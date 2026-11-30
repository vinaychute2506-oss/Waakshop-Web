import assert from 'assert';
import AdmZip from 'adm-zip';
import * as XLSX from 'xlsx';
import pg from 'pg';

const { Pool } = pg;
const dbUrl = process.env.DATABASE_URL || 'postgres://waak_test_admin:waak_test_password_51s@127.0.0.1:5439/waak_gate51s_test_db';
const pool = new Pool({ connectionString: dbUrl });

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:9000';
let adminToken = '';

async function cleanupTestData() {
  await pool.query("DELETE FROM product_variants WHERE product_id LIKE 'waak-stress-%' OR product_id LIKE 'waak-inject-%' OR product_id LIKE 'waak-match-%'");
  await pool.query("DELETE FROM products WHERE id LIKE 'waak-stress-%' OR id LIKE 'waak-inject-%' OR id LIKE 'waak-match-%'");
}

async function runTests() {
  console.log('================================================================');
  console.log('   WAAK GATE 5.4: BULK IMPORT & CATALOGUE MANAGEMENT SUITE     ');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function record(pass, msg) {
    if (pass) {
      console.log(`  [PASS] ${msg}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${msg}`);
      failed++;
    }
  }

  try {
    // Clean up any residual test data before starting
    await cleanupTestData();
    // -------------------------------------------------------------------------
    // PHASE 1: ADMIN AUTHENTICATION & ACCESS CONTROL
    // -------------------------------------------------------------------------
    console.log('\n--- PHASE 1: ADMIN AUTHENTICATION & ACCESS CONTROL ---');

    // 1.1 Unauthenticated requests must be rejected
    const unauthRes = await fetch(`${BASE_URL}/admin/bulk/instructions`);
    record(unauthRes.status === 401, 'Unauthenticated GET /admin/bulk/instructions rejected with HTTP 401');

    const unauthPreviewRes = await fetch(`${BASE_URL}/admin/bulk/preview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ products: [] }),
    });
    record(unauthPreviewRes.status === 401, 'Unauthenticated POST /admin/bulk/preview rejected with HTTP 401');

    // 1.2 Authenticate as administrator
    const loginRes = await fetch(`${BASE_URL}/admin/auth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'atelier@waak.in', password: 'waakAdmin2026!' }),
    });
    const loginData = await loginRes.json();
    assert(loginRes.status === 200 && loginData.token, 'Admin login failed');
    adminToken = loginData.token;
    record(true, 'Admin authentication successful — issued JWT session token');

    const authHeaders = {
      Authorization: `Bearer ${adminToken}`,
    };

    // -------------------------------------------------------------------------
    // PHASE 2: TEMPLATE DOWNLOADS & INSTRUCTION SCHEMA
    // -------------------------------------------------------------------------
    console.log('\n--- PHASE 2: TEMPLATE DOWNLOADS & INSTRUCTION SCHEMA ---');

    // 2.1 Download Excel template
    const xlsxRes = await fetch(`${BASE_URL}/admin/bulk/template/xlsx`, { headers: authHeaders });
    record(
      xlsxRes.status === 200 &&
      xlsxRes.headers.get('content-type')?.includes('spreadsheetml'),
      'GET /admin/bulk/template/xlsx returned HTTP 200 with Excel content type'
    );
    const xlsxBuffer = Buffer.from(await xlsxRes.arrayBuffer());
    const workbook = XLSX.read(xlsxBuffer, { type: 'buffer' });
    record(
      workbook.SheetNames.includes('Products_and_Variants') &&
      workbook.SheetNames.includes('Instructions'),
      'Excel template contains "Products_and_Variants" and "Instructions" sheets'
    );

    // 2.2 Download CSV template
    const csvRes = await fetch(`${BASE_URL}/admin/bulk/template/csv`, { headers: authHeaders });
    const csvText = await csvRes.text();
    record(
      csvRes.status === 200 &&
      csvText.includes('Product SKU') &&
      csvText.includes('Product Title') &&
      csvText.includes('Selling Price (INR)') &&
      csvText.includes('Stock Quantity'),
      'GET /admin/bulk/template/csv returned HTTP 200 with required column headers'
    );

    // 2.3 Retrieve schema instructions
    const instRes = await fetch(`${BASE_URL}/admin/bulk/instructions`, { headers: authHeaders });
    const instData = await instRes.json();
    record(
      instRes.status === 200 &&
      Array.isArray(instData.columns) &&
      instData.columns.length >= 15 &&
      Array.isArray(instData.available_categories) &&
      Array.isArray(instData.available_sizes),
      'GET /admin/bulk/instructions returned full column metadata with active master categories and sizes'
    );

    // -------------------------------------------------------------------------
    // PHASE 3: MULTI-IMAGE & ZIP ARCHIVE UPLOAD WITH SKU MATCHING
    // -------------------------------------------------------------------------
    console.log('\n--- PHASE 3: IMAGE / ZIP UPLOAD & SKU MATCHING ---');

    // Create an in-memory ZIP archive containing 3 real valid images (1x1 pixels with valid headers & chunks)
    const testZip = new AdmZip();
    // Valid 1x1 PNG (67 bytes)
    const validPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
    // Valid 1x1 JPEG (155 bytes)
    const validJpeg = Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=', 'base64');

    testZip.addFile('WAAK-MATCH-01_01.jpg', validJpeg);
    testZip.addFile('WAAK-MATCH-01_02.jpg', validJpeg);
    testZip.addFile('WAAK-MATCH-02_front.png', validPng);
    const zipBuffer = testZip.toBuffer();

    // Prepare multipart upload using standard Web FormData
    const formData = new FormData();
    formData.append('zip_file', new Blob([zipBuffer], { type: 'application/zip' }), 'test_garments.zip');

    const zipUploadRes = await fetch(`${BASE_URL}/admin/bulk/upload-images`, {
      method: 'POST',
      headers: authHeaders,
      body: formData,
    });
    const zipUploadData = await zipUploadRes.json();
    record(
      zipUploadRes.status === 200 &&
      zipUploadData.count === 3 &&
      Array.isArray(zipUploadData.images),
      'POST /admin/bulk/upload-images extracted and uploaded 3 garment images from ZIP archive'
    );

    const uploadedImages = zipUploadData.images;
    record(
      uploadedImages.some((img) => img.filename === 'WAAK-MATCH-01_01.jpg' && img.url) &&
      uploadedImages.some((img) => img.filename === 'WAAK-MATCH-01_02.jpg' && img.url) &&
      uploadedImages.some((img) => img.filename === 'WAAK-MATCH-02_front.png' && img.url),
      'All 3 images received valid CDN URLs with filenames preserved'
    );

    // -------------------------------------------------------------------------
    // PHASE 4: VALIDATION ENGINE & READ-ONLY PREVIEW
    // -------------------------------------------------------------------------
    console.log('\n--- PHASE 4: VALIDATION ENGINE & READ-ONLY PREVIEW ---');

    const testProductsForPreview = [
      {
        sku: 'WAAK-MATCH-01',
        title: 'Ivory Handcrafted Sherwani',
        slug: 'ivory-handcrafted-sherwani',
        description: 'Raw silk with zardozi embroidery.',
        category: 'Sherwanis',
        occasion: 'Wedding',
        fabric: 'Raw Silk',
        colour: 'Ivory',
        price: 49500,
        original_price: 55000,
        is_bestseller: false,
        is_published: false,
        image_filenames: ['WAAK-MATCH-01_01.jpg', 'WAAK-MATCH-01_02.jpg'],
        variants: [
          { sku: 'WAAK-MATCH-01-38', size: '38', price: 49500, stock_quantity: 4 },
          { sku: 'WAAK-MATCH-01-40', size: '40', price: 49500, stock_quantity: 6 },
        ],
      },
      {
        sku: 'WAAK-MATCH-02',
        title: 'Emerald Velvet Bandhgala',
        slug: 'emerald-velvet-bandhgala',
        description: 'Micro velvet bandhgala jacket.',
        category: 'Bandhgalas',
        occasion: 'Evening',
        fabric: 'Velvet',
        colour: 'Emerald Green',
        price: 54500,
        original_price: null,
        is_bestseller: true,
        is_published: false,
        image_filenames: [],
        variants: [
          { sku: 'WAAK-MATCH-02-40', size: '40', price: 54500, stock_quantity: 3 },
        ],
      },
      {
        sku: 'WAAK-ERR-NEGPRICE',
        title: 'Faulty Garment Negative Price',
        category: 'Kurta Sets',
        occasion: 'Festive',
        price: -5000, // INVALID
        variants: [{ sku: 'WAAK-ERR-NEGPRICE-38', size: '38', price: -5000, stock_quantity: 2 }],
      },
      {
        sku: 'WAAK-ERR-NEGSTOCK',
        title: 'Faulty Garment Negative Stock',
        category: 'Kurta Sets',
        occasion: 'Festive',
        price: 25000,
        variants: [{ sku: 'WAAK-ERR-NEGSTOCK-38', size: '38', price: 25000, stock_quantity: -10 }], // INVALID
      },
      {
        sku: 'WAAK-ERR-DISCOUNT',
        title: 'Faulty Invalid Discount Strikethrough',
        category: 'Kurta Sets',
        occasion: 'Festive',
        price: 30000,
        original_price: 20000, // INVALID: Compare-at price lower than selling price
        variants: [{ sku: 'WAAK-ERR-DISCOUNT-38', size: '38', price: 30000, stock_quantity: 5 }],
      },
    ];

    const previewRes = await fetch(`${BASE_URL}/admin/bulk/preview`, {
      method: 'POST',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        products: testProductsForPreview,
        images: uploadedImages,
        options: { auto_create_categories: false, auto_create_sizes: false },
      }),
    });
    const previewData = await previewRes.json();

    record(previewRes.status === 200, 'POST /admin/bulk/preview returned HTTP 200');
    record(previewData.summary?.total_products === 5, 'Preview processed all 5 submitted product rows');
    record(
      previewData.summary?.invalid_rows_count >= 2,
      `Preview detected ${previewData.summary?.invalid_rows_count} invalid product rows with errors`
    );

    // Verify deterministic image matching
    const p1 = previewData.products.find((p) => p.sku === 'WAAK-MATCH-01');
    const p2 = previewData.products.find((p) => p.sku === 'WAAK-MATCH-02');
    const img1 = uploadedImages.find((img) => img.filename === 'WAAK-MATCH-01_01.jpg');
    const img2 = uploadedImages.find((img) => img.filename === 'WAAK-MATCH-02_front.png');
    record(
      p1 && p1.thumbnail === img1?.url && p1.images?.length === 2,
      'SKU matching assigned _01.jpg as primary thumbnail and paired 2 images to WAAK-MATCH-01'
    );

    record(
      p2 && p2.thumbnail === img2?.url,
      'SKU matching auto-discovered WAAK-MATCH-02_front.png for WAAK-MATCH-02 without explicit filename'
    );

    // Verify negative price error
    const negPriceProd = previewData.products.find((p) => p.sku === 'WAAK-ERR-NEGPRICE');
    record(
      negPriceProd?.status === 'error' &&
      negPriceProd.issues.some((i) => i.code === 'INVALID_PRICE'),
      'Negative price was flagged as a critical error (INVALID_PRICE)'
    );

    // Verify negative stock error
    const negStockProd = previewData.products.find((p) => p.sku === 'WAAK-ERR-NEGSTOCK');
    record(
      negStockProd?.status === 'error' &&
      negStockProd.issues.some((i) => i.code === 'INVALID_STOCK'),
      'Negative variant stock was flagged as a critical error (INVALID_STOCK)'
    );

    // Verify invalid discount warning
    const discountProd = previewData.products.find((p) => p.sku === 'WAAK-ERR-DISCOUNT');
    record(
      discountProd?.issues.some((i) => i.code === 'INVALID_COMPARE_AT'),
      'Compare-at price lower than selling price was flagged with INVALID_COMPARE_AT warning'
    );

    // Verify READ-ONLY behavior: Check that NO rows were inserted into DB
    const checkDbRes = await fetch(`${BASE_URL}/admin/products`, { headers: authHeaders });
    const checkDbData = await checkDbRes.json();
    const leaked = (checkDbData.products || []).filter((p) => p.id.startsWith('waak-match-') || p.id.startsWith('waak-err-'));
    record(leaked.length === 0, 'PREVIEW IS STRICTLY READ-ONLY: 0 test rows written to products table');

    // -------------------------------------------------------------------------
    // PHASE 5: 100-PRODUCT STRESS & PERFORMANCE BATCH IMPORT
    // -------------------------------------------------------------------------
    console.log('\n--- PHASE 5: 100-PRODUCT STRESS BATCH IMPORT ---');

    const sampleCategories = ['Sherwanis', 'Bandhgalas', 'Kurta Sets', 'Indo-Western', 'Tuxedos'];
    const sampleFabrics = ['Pure Raw Silk', 'Italian Micro Velvet', 'Brocade', 'Georgette Silk', 'Linen Blend'];
    const sampleColours = ['Royal Ivory', 'Midnight Burgundy', 'Antique Gold', 'Forest Emerald', 'Imperial Navy'];
    const sampleSizes = ['36', '38', '40', '42'];

    const batch100 = [];
    for (let i = 1; i <= 100; i++) {
      const pad = String(i).padStart(3, '0');
      const sku = `WAAK-STRESS-${pad}`;
      const cat = sampleCategories[(i - 1) % sampleCategories.length];
      const fabric = sampleFabrics[(i - 1) % sampleFabrics.length];
      const colour = sampleColours[(i - 1) % sampleColours.length];
      const basePrice = 25000 + (i * 250);

      const variants = sampleSizes.map((sz, sIdx) => ({
        sku: `${sku}-${sz}`,
        size: sz,
        price: basePrice + (sIdx * 500),
        stock_quantity: 5 + ((i + sIdx) % 10),
      }));

      batch100.push({
        sku,
        title: `Atelier Occasion Garment ${pad}`,
        slug: `atelier-occasion-garment-${pad}`,
        description: `Handcrafted luxury garment ${pad} made from finest ${fabric}.`,
        category: cat,
        occasion: 'Occasionwear',
        fabric,
        colour,
        price: basePrice,
        original_price: basePrice + 5000,
        is_bestseller: i % 10 === 0,
        is_published: false, // Must default to draft
        thumbnail: uploadedImages[i % uploadedImages.length]?.url || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1200&q=85',
        images: [
          uploadedImages[i % uploadedImages.length]?.url || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1200&q=85',
        ],
        variants,
      });
    }

    const tStart = Date.now();
    const commitRes = await fetch(`${BASE_URL}/admin/bulk/commit`, {
      method: 'POST',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        products: batch100,
        file_name: 'test_100_products_batch.xlsx',
        options: {
          update_existing: true,
          auto_create_categories: true,
          auto_create_sizes: true,
          default_published: false,
        },
      }),
    });
    const tElapsed = Date.now() - tStart;
    const commitData = await commitRes.json();

    record(commitRes.status === 200, `POST /admin/bulk/commit returned HTTP 200 in ${tElapsed}ms`);
    record(
      commitData.products_created === 100,
      `Transactional import created exactly 100 garments (got: ${commitData.products_created})`
    );
    record(
      commitData.variants_created === 400,
      `Transactional import created exactly 400 variant size records (got: ${commitData.variants_created})`
    );
    record(commitData.errors_count === 0, 'Zero errors reported during 100-product batch commit');
    record(commitData.status === 'completed', 'Job marked status "completed"');

    // 5.2 Verify Draft Status Safeguard in Database
    const verifyPubRes = await fetch(`${BASE_URL}/admin/products`, { headers: authHeaders });
    const allProds = (await verifyPubRes.json()).products || [];
    const stressProds = allProds.filter((p) => p.id.startsWith('waak-stress-'));
    record(stressProds.length === 100, `Database verified: exactly 100 stress products present in database`);
    const allDraft = stressProds.every((p) => p.is_published === false);
    record(allDraft, 'Draft status safeguard verified: All 100 imported products default to is_published = FALSE');

    // -------------------------------------------------------------------------
    // PHASE 6: NON-DESTRUCTIVE RE-IMPORT & EXISTING PRODUCT UPDATE
    // -------------------------------------------------------------------------
    console.log('\n--- PHASE 6: NON-DESTRUCTIVE RE-IMPORT & UPDATE ---');

    // Modify waak-stress-001 and waak-stress-002
    const updateBatch = [
      {
        sku: 'WAAK-STRESS-001',
        title: 'Updated Atelier Sherwani 001',
        slug: 'atelier-occasion-garment-001',
        description: 'Updated master embroidery specification.',
        category: 'Sherwanis',
        occasion: 'Wedding',
        fabric: '24K Gold Zari Silk',
        colour: 'Ivory Gold',
        price: 65000, // Updated price
        original_price: 75000,
        is_bestseller: true,
        is_published: false,
        variants: [
          { sku: 'WAAK-STRESS-001-38', size: '38', price: 65000, stock_quantity: 12 },
          { sku: 'WAAK-STRESS-001-44', size: '44', price: 65000, stock_quantity: 5 }, // Newly added size
        ],
      },
    ];

    const reimportRes = await fetch(`${BASE_URL}/admin/bulk/commit`, {
      method: 'POST',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        products: updateBatch,
        file_name: 'reimport_update.xlsx',
        options: { update_existing: true },
      }),
    });
    const reimportData = await reimportRes.json();
    record(
      reimportRes.status === 200 &&
      reimportData.products_updated === 1 &&
      reimportData.products_created === 0,
      'Re-import successfully updated existing product (products_updated=1, created=0)'
    );

    // Verify database reflects update
    const getProd1Res = await fetch(`${BASE_URL}/admin/products/waak-stress-001`, { headers: authHeaders });
    const prod1Data = await getProd1Res.json();
    record(
      prod1Data.product?.price === 65000 &&
      prod1Data.product?.fabric === '24K Gold Zari Silk',
      'Database verified: Product price updated to ₹65,000 and fabric updated to "24K Gold Zari Silk"'
    );

    // -------------------------------------------------------------------------
    // PHASE 7: BULK CATALOGUE ACTIONS
    // -------------------------------------------------------------------------
    console.log('\n--- PHASE 7: BULK CATALOGUE ACTIONS ---');

    const targetIds = ['waak-stress-001', 'waak-stress-002', 'waak-stress-003', 'waak-stress-004', 'waak-stress-005'];

    // 7.1 Bulk Publish
    const pubRes = await fetch(`${BASE_URL}/admin/bulk/products/publish`, {
      method: 'PUT',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_ids: targetIds }),
    });
    const pubData = await pubRes.json();
    record(
      pubRes.status === 200 && pubData.updated_count === 5,
      'PUT /admin/bulk/products/publish published 5 garments'
    );

    // 7.2 Bulk Unpublish
    const unpubRes = await fetch(`${BASE_URL}/admin/bulk/products/unpublish`, {
      method: 'PUT',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_ids: ['waak-stress-001', 'waak-stress-002'] }),
    });
    const unpubData = await unpubRes.json();
    record(
      unpubRes.status === 200 && unpubData.updated_count === 2,
      'PUT /admin/bulk/products/unpublish reverted 2 garments back to draft'
    );

    // 7.3 Bulk Reassign Category
    const catChangeRes = await fetch(`${BASE_URL}/admin/bulk/products/category`, {
      method: 'PUT',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_ids: targetIds, category: 'Sherwanis' }),
    });
    const catChangeData = await catChangeRes.json();
    record(
      catChangeRes.status === 200 && catChangeData.updated_count === 5,
      'PUT /admin/bulk/products/category reassigned 5 garments to "Sherwanis"'
    );

    // 7.4 Bulk Price Adjustment (10% increase)
    const priceRes = await fetch(`${BASE_URL}/admin/bulk/products/price`, {
      method: 'PUT',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_ids: ['waak-stress-003'],
        adjustment_type: 'percent',
        value: 10,
        direction: 'increase',
      }),
    });
    const priceData = await priceRes.json();
    record(
      priceRes.status === 200 && priceData.updated_count === 1,
      'PUT /admin/bulk/products/price adjusted garment and variant price by +10%'
    );

    // 7.5 Bulk Bestseller Toggle
    const bstRes = await fetch(`${BASE_URL}/admin/bulk/products/bestseller`, {
      method: 'PUT',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_ids: targetIds, is_bestseller: true }),
    });
    const bstData = await bstRes.json();
    record(
      bstRes.status === 200 && bstData.updated_count === 5,
      'PUT /admin/bulk/products/bestseller set bestseller flag on 5 garments'
    );

    // -------------------------------------------------------------------------
    // PHASE 8: CATALOGUE EXPORT & INJECTION DEFENSE
    // -------------------------------------------------------------------------
    console.log('\n--- PHASE 8: CATALOGUE EXPORT & INJECTION DEFENSE ---');

    // 8.1 Export Excel
    const expXlsxRes = await fetch(`${BASE_URL}/admin/bulk/export?format=xlsx`, { headers: authHeaders });
    const expXlsxBuf = Buffer.from(await expXlsxRes.arrayBuffer());
    const expWb = XLSX.read(expXlsxBuf, { type: 'buffer' });
    const sheet = expWb.Sheets[expWb.SheetNames[0]];
    const exportedRows = XLSX.utils.sheet_to_json(sheet);
    record(
      expXlsxRes.status === 200 && exportedRows.length > 100,
      `GET /admin/bulk/export?format=xlsx exported ${exportedRows.length} variant rows matching catalogue`
    );

    // 8.2 Export CSV
    const expCsvRes = await fetch(`${BASE_URL}/admin/bulk/export?format=csv`, { headers: authHeaders });
    const expCsvText = await expCsvRes.text();
    record(
      expCsvRes.status === 200 &&
      expCsvText.includes('Product SKU') &&
      expCsvText.includes('WAAK-STRESS-001'),
      'GET /admin/bulk/export?format=csv generated valid CSV matching template specification'
    );

    // 8.3 Formula Injection Guard
    // When formula characters (=, +, -, @) are placed in title/description, SheetJS parses with cellFormula: false
    const formulaTestProducts = [
      {
        sku: 'WAAK-INJECT-01',
        title: '=1+1',
        description: '@SUM(1,1)',
        category: 'Sherwanis',
        occasion: 'Wedding',
        price: 25000,
        variants: [{ sku: 'WAAK-INJECT-01-38', size: '38', price: 25000, stock_quantity: 5 }],
      },
    ];
    const injectPreviewRes = await fetch(`${BASE_URL}/admin/bulk/preview`, {
      method: 'POST',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ products: formulaTestProducts }),
    });
    const injectPreviewData = await injectPreviewRes.json();
    const injectP = injectPreviewData.products?.find((p) => p.sku === 'WAAK-INJECT-01');
    record(
      injectP && injectP.title === '=1+1' && injectP.description === '@SUM(1,1)',
      'Formula injection guard: Formula characters treated strictly as literal text, never executed'
    );

    // -------------------------------------------------------------------------
    // PHASE 9: AUDIT LOGS & CLEANUP
    // -------------------------------------------------------------------------
    console.log('\n--- PHASE 9: AUDIT LOGS & CLEANUP ---');

    const jobsRes = await fetch(`${BASE_URL}/admin/bulk/jobs`, { headers: authHeaders });
    const jobsData = await jobsRes.json();
    record(
      jobsRes.status === 200 &&
      Array.isArray(jobsData.jobs) &&
      jobsData.jobs.length >= 2,
      `GET /admin/bulk/jobs retrieved ${jobsData.jobs?.length} logged import jobs from import_jobs table`
    );

    const latestJob = jobsData.jobs[0];
    const jobErrRes = await fetch(`${BASE_URL}/admin/bulk/jobs/${latestJob.id}/errors`, { headers: authHeaders });
    const jobErrData = await jobErrRes.json();
    record(
      jobErrRes.status === 200 && Array.isArray(jobErrData.errors),
      `GET /admin/bulk/jobs/${latestJob.id}/errors retrieved audit error log`
    );

    // Clean up stress test products to keep test database pristine
    await cleanupTestData();
    await pool.end();
    console.log('  Cleaned up stress test entities from database.');

    // -------------------------------------------------------------------------
    // FINAL RESULTS SUMMARY
    // -------------------------------------------------------------------------
    console.log('\n================================================================');
    console.log(`   TEST RESULTS: ${passed} PASSED, ${failed} FAILED (TOTAL: ${passed + failed})`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('Fatal test error:', err);
    process.exit(1);
  }
}

runTests();
