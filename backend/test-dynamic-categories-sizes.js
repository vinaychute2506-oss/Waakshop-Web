import assert from 'assert';

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:9000';
let adminToken = '';

async function runTests() {
  console.log('================================================================');
  console.log('   WAAK GATE 5.3: DYNAMIC CATEGORIES & SIZES INTEGRATION SUITE  ');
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
    // 1. Authenticate Admin
    console.log('\n--- PHASE 1: ADMIN AUTHENTICATION ---');
    const loginRes = await fetch(`${BASE_URL}/admin/auth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'atelier@waak.in', password: 'waakAdmin2026!' }),
    });
    const loginData = await loginRes.json();
    assert(loginRes.status === 200 && loginData.token, 'Admin authentication successful');
    adminToken = loginData.token;
    record(true, 'Admin authentication issued JWT session token');

    // 2. Storefront Public APIs
    console.log('\n--- PHASE 2: STOREFRONT PUBLIC APIS ---');
    const storeCatRes = await fetch(`${BASE_URL}/store/categories`);
    const storeCatData = await storeCatRes.json();
    record(storeCatRes.status === 200 && Array.isArray(storeCatData.categories), `GET /store/categories returned ${storeCatData.categories?.length} active categories`);

    const storeSizesRes = await fetch(`${BASE_URL}/store/sizes`);
    const storeSizesData = await storeSizesRes.json();
    record(storeSizesRes.status === 200 && Array.isArray(storeSizesData.sizes), `GET /store/sizes returned ${storeSizesData.sizes?.length} active master sizes`);

    // 3. Dynamic Category Management (Admin CRUD & Safeguards)
    console.log('\n--- PHASE 3: CATEGORY CRUD & SAFEGUARDS ---');
    // List admin categories
    const adminCatRes = await fetch(`${BASE_URL}/admin/categories`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    const adminCatData = await adminCatRes.json();
    record(adminCatRes.status === 200 && adminCatData.count >= 6, `Admin categories list fetched (${adminCatData.count} categories)`);

    // Create a new category
    const testCatName = `Royal Heritage ${Date.now().toString().slice(-4)}`;
    const createCatRes = await fetch(`${BASE_URL}/admin/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: testCatName,
        slug: '', // Auto-generate slug
        description: 'Bespoke imperial royal heritage ceremonial collection',
        image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10',
        display_order: 99,
        is_active: true,
      }),
    });
    const createCatData = await createCatRes.json();
    record(createCatRes.status === 201 && createCatData.category?.id, `Category "${testCatName}" created with slug "${createCatData.category?.slug}"`);
    const createdCatId = createCatData.category?.id;

    // Reject duplicate category name
    const dupCatRes = await fetch(`${BASE_URL}/admin/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: testCatName,
        description: 'Duplicate test',
      }),
    });
    record(dupCatRes.status === 409, `Duplicate category name correctly rejected with HTTP 409`);

    // Update category
    const updatedCatName = `${testCatName} Atelier Edition`;
    const updateCatRes = await fetch(`${BASE_URL}/admin/categories/${createdCatId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: updatedCatName,
        description: 'Updated bespoke description',
        display_order: 95,
        is_active: true,
      }),
    });
    const updateCatData = await updateCatRes.json();
    record(updateCatRes.status === 200 && updateCatData.category?.name === updatedCatName, `Category updated to "${updatedCatName}"`);

    // Category Deactivation
    const deactCatRes = await fetch(`${BASE_URL}/admin/categories/${createdCatId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ is_active: false }),
    });
    record(deactCatRes.status === 200, `Category deactivated via PATCH /admin/categories/:id/status`);

    // Verify deactivated category does NOT appear in storefront GET /store/categories
    const storeCatAfterDeactRes = await fetch(`${BASE_URL}/store/categories`);
    const storeCatAfterDeactData = await storeCatAfterDeactRes.json();
    const isHidden = !storeCatAfterDeactData.categories.some((c) => c.id === createdCatId);
    record(isHidden, `Deactivated category is hidden from public storefront response`);

    // Reactivate category
    await fetch(`${BASE_URL}/admin/categories/${createdCatId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ is_active: true }),
    });

    // Safe deletion test: Try deleting a category with assigned products
    const indianWearCat = adminCatData.categories.find((c) => c.product_count > 0) || adminCatData.categories[0];
    if (indianWearCat && indianWearCat.product_count > 0) {
      const deleteBlockedRes = await fetch(`${BASE_URL}/admin/categories/${indianWearCat.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` },
      });
      const deleteBlockedData = await deleteBlockedRes.json();
      record(deleteBlockedRes.status === 400 && deleteBlockedData.product_count > 0, `Safe Deletion: Blocked deletion of category "${indianWearCat.name}" with ${deleteBlockedData.product_count} assigned products`);
    } else {
      record(true, `Safe Deletion test skipped: no populated categories found in test seed`);
    }

    // Delete the empty newly created category
    const deleteCatRes = await fetch(`${BASE_URL}/admin/categories/${createdCatId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    record(deleteCatRes.status === 200, `Empty category successfully deleted with HTTP 200`);

    // 4. Dynamic Size Management (Admin CRUD & Safeguards)
    console.log('\n--- PHASE 4: SIZE CRUD & SAFEGUARDS ---');
    // List admin sizes
    const adminSizesRes = await fetch(`${BASE_URL}/admin/sizes`, {
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    const adminSizesData = await adminSizesRes.json();
    record(adminSizesRes.status === 200 && adminSizesData.count >= 14, `Admin master sizes list fetched (${adminSizesData.count} sizes across numeric/alphabetic/custom)`);

    // Create a new size
    const testSizeLabel = `52-Long-${Date.now().toString().slice(-4)}`;
    const createSizeRes = await fetch(`${BASE_URL}/admin/sizes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        label: testSizeLabel,
        size_type: 'numeric',
        display_order: 8,
        is_active: true,
      }),
    });
    const createSizeData = await createSizeRes.json();
    record(createSizeRes.status === 201 && createSizeData.size?.id, `Master size "${testSizeLabel}" created`);
    const createdSizeId = createSizeData.size?.id;

    // Reject duplicate size label
    const dupSizeRes = await fetch(`${BASE_URL}/admin/sizes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        label: testSizeLabel,
        size_type: 'numeric',
      }),
    });
    record(dupSizeRes.status === 409, `Duplicate size label correctly rejected with HTTP 409`);

    // Update size
    const updatedSizeLabel = `${testSizeLabel}-Mod`;
    const updateSizeRes = await fetch(`${BASE_URL}/admin/sizes/${createdSizeId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        label: updatedSizeLabel,
        size_type: 'custom',
        display_order: 25,
      }),
    });
    const updateSizeData = await updateSizeRes.json();
    record(updateSizeRes.status === 200 && updateSizeData.size?.label === updatedSizeLabel, `Master size updated to "${updatedSizeLabel}"`);

    // Size Deactivation
    const deactSizeRes = await fetch(`${BASE_URL}/admin/sizes/${createdSizeId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ is_active: false }),
    });
    record(deactSizeRes.status === 200, `Master size deactivated via PATCH /admin/sizes/:id/status`);

    // Verify deactivated size does NOT appear in storefront GET /store/sizes
    const storeSizesAfterDeactRes = await fetch(`${BASE_URL}/store/sizes`);
    const storeSizesAfterDeactData = await storeSizesAfterDeactRes.json();
    const isSizeHidden = !storeSizesAfterDeactData.sizes.some((s) => s.id === createdSizeId);
    record(isSizeHidden, `Deactivated size is hidden from storefront sizes list`);

    // Safe deletion test: Try deleting a size assigned to active product variants
    const assignedSize = adminSizesData.sizes.find((s) => s.variant_count > 0);
    if (assignedSize) {
      const deleteBlockedRes = await fetch(`${BASE_URL}/admin/sizes/${assignedSize.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` },
      });
      const deleteBlockedData = await deleteBlockedRes.json();
      record(deleteBlockedRes.status === 400 && deleteBlockedData.variant_count > 0, `Safe Deletion: Blocked deletion of size "${assignedSize.label}" assigned to ${deleteBlockedData.variant_count} product variants`);
    } else {
      record(true, `Safe Deletion size check skipped (no variants found in seed)`);
    }

    // Delete the empty newly created size
    const deleteSizeRes = await fetch(`${BASE_URL}/admin/sizes/${createdSizeId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${adminToken}` },
    });
    record(deleteSizeRes.status === 200, `Unassigned master size successfully deleted with HTTP 200`);

    // 5. Product Variant & Out-of-Stock Verification
    console.log('\n--- PHASE 5: PRODUCT VARIANTS & OUT-OF-STOCK VERIFICATION ---');
    // Fetch products list from storefront
    const productsRes = await fetch(`${BASE_URL}/store/products`);
    const productsData = await productsRes.json();
    record(productsRes.status === 200 && Array.isArray(productsData.products) && productsData.products.length > 0, `Storefront catalogue returned ${productsData.products?.length} published products`);

    const targetProduct = productsData.products[0];
    const targetId = targetProduct.id;

    // Query product details
    const prodDetailRes = await fetch(`${BASE_URL}/store/products/${targetId}`);
    const prodDetailData = await prodDetailRes.json();
    record(prodDetailRes.status === 200 && prodDetailData.product?.variants?.length > 0, `Storefront PDP returned ${prodDetailData.product?.variants?.length} variants for ${targetId}`);

    // Verify out-of-stock variant behavior (Size 36 has stock_quantity: 0)
    const size36Variant = prodDetailData.product?.variants?.find((v) => v.size === '36');
    const isSize36OutOfStock = size36Variant ? size36Variant.stock_quantity === 0 : false;
    record(isSize36OutOfStock, `Size 36 variant correctly reports stock_quantity = 0 (Out-of-stock state)`);

    // Create a storefront cart
    const createCartRes = await fetch(`${BASE_URL}/store/carts`, { method: 'POST' });
    const createCartData = await createCartRes.json();
    const cartId = createCartData.cart?.id;
    record(Boolean(cartId), `Storefront shopping cart initialized (${cartId})`);

    // Attempting to add out of stock variant (Size 36) to cart must be rejected
    const addOutOfStockRes = await fetch(`${BASE_URL}/store/carts/${cartId}/line-items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_id: targetId,
        size: '36',
        quantity: 1,
      }),
    });
    const addOutOfStockData = await addOutOfStockRes.json();
    record(addOutOfStockRes.status === 400 && addOutOfStockData.available_stock === 0, `Adding out-of-stock variant (size 36) rejected with HTTP 400 (${addOutOfStockData.error})`);

    // Verify adding in-stock variant (Size 40) succeeds
    const addInStockRes = await fetch(`${BASE_URL}/store/carts/${cartId}/line-items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_id: targetId,
        size: '40',
        quantity: 1,
      }),
    });
    const addInStockData = await addInStockRes.json();
    record(addInStockRes.status === 200 && addInStockData.cart?.items?.length === 1, `Adding in-stock variant (size 40) succeeded, cart updated`);

    console.log('\n================================================================');
    console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Fatal test error:', err);
    process.exit(1);
  }
}

runTests();
