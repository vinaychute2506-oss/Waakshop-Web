import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { adminAuth } from '../middleware/auth';
import { uploadRateLimiter } from '../middleware/rateLimiter';
import { pool } from '../db';
import {
  generateSampleExcelTemplate,
  generateSampleCsvTemplate,
  parseSpreadsheetBuffer,
  extractAndUploadZipImages,
  matchImagesToProducts,
  validateProducts,
  commitBulkImport,
  exportCatalogue,
  isValidImageBytes,
  UploadedImageRef,
} from '../services/bulkImport';
import { uploadImageBuffer } from '../services/cloudinary';

const router = Router();

// Multer in-memory storage config
const uploadMemory = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100 MB max for ZIP or spreadsheet
  },
});

// -----------------------------------------------------------------------------
// 1. Downloadable Templates & Column Instructions (Task 1)
// -----------------------------------------------------------------------------

// GET /admin/bulk/template/xlsx
router.get('/template/xlsx', adminAuth, (_req: Request, res: Response) => {
  try {
    const buffer = generateSampleExcelTemplate();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="waak_bulk_product_template.xlsx"');
    res.send(buffer);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to generate Excel template' });
  }
});

// GET /admin/bulk/template/csv
router.get('/template/csv', adminAuth, (_req: Request, res: Response) => {
  try {
    const csvString = generateSampleCsvTemplate();
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="waak_bulk_product_template.csv"');
    res.send(csvString);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to generate CSV template' });
  }
});

// GET /admin/bulk/instructions
router.get('/instructions', adminAuth, async (_req: Request, res: Response) => {
  try {
    const catRes = await pool.query('SELECT name FROM categories WHERE is_active = TRUE ORDER BY display_order ASC');
    const sizeRes = await pool.query('SELECT label FROM sizes WHERE is_active = TRUE ORDER BY display_order ASC');

    res.json({
      title: 'WAAK Bulk Catalogue Import Guidelines',
      available_categories: catRes.rows.map((r) => r.name),
      available_sizes: sizeRes.rows.map((r) => r.label),
      columns: [
        { name: 'Product SKU', required: true, example: 'WAAK-001', note: 'Used to group multiple sizes of the same garment.' },
        { name: 'Product Title', required: true, example: 'Royal Ivory Zardozi Sherwani' },
        { name: 'Product Slug', required: false, example: 'royal-ivory-sherwani', note: 'Auto-generated from title if blank.' },
        { name: 'Description', required: false, example: 'Handcrafted raw silk...' },
        { name: 'Category', required: true, example: 'Sherwanis', note: 'Must match an active master category or be auto-created.' },
        { name: 'Occasion', required: true, example: 'Wedding' },
        { name: 'Fabric', required: false, example: 'Pure Raw Silk' },
        { name: 'Colour', required: false, example: 'Ivory & Gold' },
        { name: 'Selling Price (INR)', required: true, example: '49500', note: 'Positive integer in INR.' },
        { name: 'Compare-at Price (INR)', required: false, example: '56000', note: 'Original price for strikethrough. Must be >= Selling Price.' },
        { name: 'Size', required: true, example: '38', note: 'Variant chest size or standard size.' },
        { name: 'Variant SKU', required: false, example: 'WAAK-001-38', note: 'Auto-generated as [Product SKU]-[Size] if omitted.' },
        { name: 'Variant Price (INR)', required: false, example: '49500', note: 'Defaults to Selling Price.' },
        { name: 'Stock Quantity', required: true, example: '6', note: 'Units in atelier stock (0 indicates Sold Out).' },
        { name: 'Image Filenames', required: false, example: 'WAAK-001_01.jpg; WAAK-001_02.jpg', note: 'Semicolon-separated or matched automatically by SKU.' },
        { name: 'Is Bestseller', required: false, example: 'FALSE' },
        { name: 'Is Published', required: false, example: 'FALSE', note: 'Defaults to FALSE (draft status) for safe review.' },
      ],
      image_matching_rules: [
        'Image filenames starting with Product SKU (e.g. WAAK-001_01.jpg) are automatically paired with the garment.',
        'Images containing "_01", "-1", or "_front" become the primary storefront thumbnail.',
        'Subsequent images are added to the garment image gallery in alphabetical order.',
        'ZIP archives containing images are automatically extracted and scanned.',
      ],
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to retrieve instructions' });
  }
});

// -----------------------------------------------------------------------------
// 2. Bulk Image Upload & ZIP Archive Ingestion (Tasks 2 & 7)
// -----------------------------------------------------------------------------

router.post(
  '/upload-images',
  adminAuth,
  uploadRateLimiter,
  uploadMemory.fields([
    { name: 'images', maxCount: 100 },
    { name: 'zip_file', maxCount: 1 },
  ]),
  async (req: Request, res: Response) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
      const uploadedImages: UploadedImageRef[] = [];
      const errors: string[] = [];

      // 1. Process ZIP Archive if provided
      if (files?.zip_file && files.zip_file[0]) {
        const zipFile = files.zip_file[0];
        try {
          const zipExtracted = await extractAndUploadZipImages(zipFile.buffer);
          uploadedImages.push(...zipExtracted);
        } catch (zipErr: any) {
          errors.push(`ZIP archive extraction failed: ${zipErr.message}`);
        }
      }

      // 2. Process Individual Image Files if provided
      if (files?.images && files.images.length > 0) {
        for (const file of files.images) {
          const ext = path.extname(file.originalname).toLowerCase();
          if (!isValidImageBytes(file.buffer, ext)) {
            errors.push(`File "${file.originalname}" is not a valid image format.`);
            continue;
          }

          try {
            const uploaded = await uploadImageBuffer(file.buffer, file.originalname);
            uploadedImages.push({
              filename: file.originalname,
              url: uploaded.secure_url,
              size: file.buffer.length,
            });
          } catch (uploadErr: any) {
            errors.push(`Upload failed for "${file.originalname}": ${uploadErr.message}`);
          }
        }
      }

      if (uploadedImages.length === 0 && errors.length > 0) {
        res.status(400).json({ error: errors.join('; '), errors });
        return;
      }

      res.json({
        images: uploadedImages,
        count: uploadedImages.length,
        errors,
        message: `Successfully uploaded and processed ${uploadedImages.length} garment image(s).`,
      });
    } catch (err: any) {
      console.error('Bulk image upload error:', err);
      res.status(500).json({ error: err.message || 'Failed to process bulk image uploads' });
    }
  }
);

// -----------------------------------------------------------------------------
// 3. Product Import Validation & Preview (Tasks 4 & 5 — Read-Only)
// -----------------------------------------------------------------------------

router.post(
  '/preview',
  adminAuth,
  uploadMemory.single('file'),
  async (req: Request, res: Response) => {
    try {
      let rawProducts: any[] = [];
      let availableImages: UploadedImageRef[] = [];
      let options: any = {};

      if (req.file) {
        // Multipart file upload (.xlsx or .csv)
        const fileExt = path.extname(req.file.originalname).toLowerCase();
        if (fileExt !== '.xlsx' && fileExt !== '.csv' && fileExt !== '.xls') {
          res.status(400).json({ error: 'Unsupported file format. Please upload an Excel (.xlsx) or CSV (.csv) file.' });
          return;
        }

        rawProducts = parseSpreadsheetBuffer(req.file.buffer);

        if (req.body.images) {
          try {
            availableImages = JSON.parse(req.body.images);
          } catch {
            availableImages = [];
          }
        }
        if (req.body.options) {
          try {
            options = JSON.parse(req.body.options);
          } catch {
            options = {};
          }
        }
      } else if (req.body.products) {
        // JSON preview request with pre-parsed products
        rawProducts = req.body.products;
        availableImages = Array.isArray(req.body.images) ? req.body.images : [];
        options = req.body.options || {};
      } else {
        res.status(400).json({ error: 'No spreadsheet file or parsed product data provided.' });
        return;
      }

      if (rawProducts.length === 0) {
        res.status(400).json({ error: 'Spreadsheet contains 0 valid product rows.' });
        return;
      }

      // Match images by SKU
      const { matchedProducts, unmatchedImages } = matchImagesToProducts(rawProducts, availableImages);

      // Fetch active master categories and sizes from DB for validation
      const catRes = await pool.query('SELECT name FROM categories WHERE is_active = TRUE');
      const sizeRes = await pool.query('SELECT label FROM sizes WHERE is_active = TRUE');
      const dbCategories = catRes.rows.map((r) => r.name);
      const dbSizes = sizeRes.rows.map((r) => r.label);

      // Fetch existing products and variants for diff detection
      const existingProdsRes = await pool.query('SELECT id, title, price, category FROM products');
      const existingProductMap = new Map<string, any>();
      for (const ep of existingProdsRes.rows) {
        existingProductMap.set(ep.id.toLowerCase(), ep);
        existingProductMap.set(ep.title.toLowerCase(), ep);
      }

      // Run validation engine
      const preview = validateProducts(matchedProducts, dbCategories, dbSizes, existingProductMap, options);
      preview.unmatched_images = unmatchedImages;

      res.json(preview);
    } catch (err: any) {
      console.error('Import preview error:', err);
      res.status(400).json({ error: err.message || 'Failed to generate product import preview' });
    }
  }
);

// -----------------------------------------------------------------------------
// 4. Batch Import Execution (Task 6 — Transactional Commit)
// -----------------------------------------------------------------------------

router.post('/commit', adminAuth, async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { products, options = {}, file_name = 'bulk_import.xlsx' } = req.body;

    if (!products || !Array.isArray(products) || products.length === 0) {
      res.status(400).json({ error: 'No validated products provided for import commit.' });
      return;
    }

    const adminEmail = (req as any).admin?.email || 'atelier@waak.in';

    const result = await commitBulkImport(client, products, options, file_name, adminEmail);
    res.json(result);
  } catch (err: any) {
    console.error('Import commit error:', err);
    res.status(500).json({ error: err.message || 'Transactional bulk import failed.' });
  } finally {
    client.release();
  }
});

// -----------------------------------------------------------------------------
// 5. Import Jobs Audit History & Error Logs (Task 6)
// -----------------------------------------------------------------------------

router.get('/jobs', adminAuth, async (_req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM import_jobs ORDER BY created_at DESC LIMIT 50');
    res.json({ jobs: result.rows, count: result.rows.length });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve import jobs history' });
  }
});

router.get('/jobs/:id/errors', adminAuth, async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT file_name, error_log FROM import_jobs WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Import job not found' });
      return;
    }

    const job = result.rows[0];
    const errors = job.error_log || [];

    res.json({
      job_id: req.params.id,
      file_name: job.file_name,
      errors_count: errors.length,
      errors,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve job error log' });
  }
});

// -----------------------------------------------------------------------------
// 6. Bulk Catalogue Actions & Export (Task 8)
// -----------------------------------------------------------------------------

// PUT /admin/bulk/products/publish
router.put('/products/publish', adminAuth, async (req: Request, res: Response) => {
  try {
    const { product_ids } = req.body;
    if (!product_ids || !Array.isArray(product_ids) || product_ids.length === 0) {
      res.status(400).json({ error: 'product_ids array required' });
      return;
    }

    const result = await pool.query(
      'UPDATE products SET is_published = TRUE, updated_at = NOW() WHERE id = ANY($1) RETURNING id',
      [product_ids]
    );

    res.json({ success: true, updated_count: result.rowCount, message: `Published ${result.rowCount} garment(s)` });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to bulk publish products' });
  }
});

// PUT /admin/bulk/products/unpublish
router.put('/products/unpublish', adminAuth, async (req: Request, res: Response) => {
  try {
    const { product_ids } = req.body;
    if (!product_ids || !Array.isArray(product_ids) || product_ids.length === 0) {
      res.status(400).json({ error: 'product_ids array required' });
      return;
    }

    const result = await pool.query(
      'UPDATE products SET is_published = FALSE, updated_at = NOW() WHERE id = ANY($1) RETURNING id',
      [product_ids]
    );

    res.json({ success: true, updated_count: result.rowCount, message: `Unpublished ${result.rowCount} garment(s) to draft status` });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to bulk unpublish products' });
  }
});

// PUT /admin/bulk/products/category
router.put('/products/category', adminAuth, async (req: Request, res: Response) => {
  try {
    const { product_ids, category } = req.body;
    if (!product_ids || !Array.isArray(product_ids) || product_ids.length === 0 || !category) {
      res.status(400).json({ error: 'product_ids array and category string required' });
      return;
    }

    // Verify category exists
    const catCheck = await pool.query('SELECT id FROM categories WHERE name = $1', [category]);
    if (catCheck.rows.length === 0) {
      res.status(400).json({ error: `Category "${category}" does not exist in master categories.` });
      return;
    }

    const result = await pool.query(
      'UPDATE products SET category = $1, updated_at = NOW() WHERE id = ANY($2) RETURNING id',
      [category, product_ids]
    );

    res.json({ success: true, updated_count: result.rowCount, message: `Reassigned ${result.rowCount} garment(s) to "${category}"` });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to bulk reassign category' });
  }
});

// PUT /admin/bulk/products/bestseller
router.put('/products/bestseller', adminAuth, async (req: Request, res: Response) => {
  try {
    const { product_ids, is_bestseller } = req.body;
    if (!product_ids || !Array.isArray(product_ids) || is_bestseller === undefined) {
      res.status(400).json({ error: 'product_ids array and is_bestseller boolean required' });
      return;
    }

    const result = await pool.query(
      'UPDATE products SET is_bestseller = $1, updated_at = NOW() WHERE id = ANY($2) RETURNING id',
      [Boolean(is_bestseller), product_ids]
    );

    res.json({ success: true, updated_count: result.rowCount, message: `Updated bestseller status on ${result.rowCount} garment(s)` });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to bulk update bestseller status' });
  }
});

// PUT /admin/bulk/products/price
router.put('/products/price', adminAuth, async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { product_ids, adjustment_type, value, direction } = req.body;
    if (!product_ids || !Array.isArray(product_ids) || product_ids.length === 0 || !value) {
      res.status(400).json({ error: 'product_ids, adjustment_type (percent/fixed), value, and direction required' });
      return;
    }

    const parsedVal = Math.abs(parseFloat(value));
    const mult = direction === 'decrease' ? -1 : 1;

    await client.query('BEGIN');

    // Fetch current products
    const prods = await client.query('SELECT id, price FROM products WHERE id = ANY($1)', [product_ids]);
    let updatedCount = 0;

    for (const p of prods.rows) {
      let newPrice = p.price;
      if (adjustment_type === 'percent') {
        newPrice = Math.round(p.price * (1 + (mult * (parsedVal / 100))));
      } else {
        newPrice = p.price + (mult * parsedVal);
      }
      if (newPrice < 100) newPrice = 100; // Minimum price guard

      await client.query('UPDATE products SET price = $1, updated_at = NOW() WHERE id = $2', [newPrice, p.id]);
      await client.query('UPDATE product_variants SET price = $1 WHERE product_id = $2', [newPrice, p.id]);
      updatedCount++;
    }

    await client.query('COMMIT');
    res.json({ success: true, updated_count: updatedCount, message: `Updated prices on ${updatedCount} garment(s) and their variants.` });
  } catch (err: any) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: 'Failed to bulk update product prices' });
  } finally {
    client.release();
  }
});

// GET /admin/bulk/export
router.get('/export', adminAuth, async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const format = req.query.format === 'csv' ? 'csv' : 'xlsx';
    const ids = req.query.ids ? String(req.query.ids).split(',').map((s) => s.trim()).filter(Boolean) : undefined;

    const exported = await exportCatalogue(client, ids, format);

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="waak_catalogue_export.csv"');
      res.send(exported);
    } else {
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="waak_catalogue_export.xlsx"');
      res.send(exported);
    }
  } catch (err: any) {
    console.error('Catalogue export error:', err);
    res.status(500).json({ error: 'Failed to export catalogue' });
  } finally {
    client.release();
  }
});

export default router;
