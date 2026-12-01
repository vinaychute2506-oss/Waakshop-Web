import { Router, Request, Response } from 'express';
import { pool } from '../db';
import { getPublishedSettings } from '../services/cms';

const router = Router();
const STOREFRONT_BASE_URL = 'https://www.waakshop.com';

function toPublicImageUrl(rawUrl?: string | null): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return `${STOREFRONT_BASE_URL}/assets/campaign-hero-palace.jpg`;
  }
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `${STOREFRONT_BASE_URL}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

function formatAiProduct(row: any, includeDescription = false) {
  const price = Number(row.price);
  const rawCompareAt = row.compare_at_price ?? row.original_price;
  const compareAt = rawCompareAt && Number(rawCompareAt) > price ? Number(rawCompareAt) : null;

  const variants = Array.isArray(row.variants) ? row.variants : [];
  const inStockSizes = variants.filter((v: any) => Number(v.stock_quantity) > 0).map((v: any) => v.size);
  const outOfStockSizes = variants.filter((v: any) => Number(v.stock_quantity) <= 0).map((v: any) => v.size);

  const formatted: Record<string, any> = {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle || '',
    category: row.category || '',
    occasion: row.occasion || '',
    fabric: row.fabric || '',
    colour: row.colour || '',
    currency: 'INR',
    price,
    compare_at_price: compareAt,
    in_stock: inStockSizes.length > 0,
    in_stock_sizes: inStockSizes,
    out_of_stock_sizes: outOfStockSizes,
    image_url: toPublicImageUrl(row.thumbnail),
    product_url: `${STOREFRONT_BASE_URL}/product?id=${encodeURIComponent(row.id)}`,
  };

  if (includeDescription) {
    formatted.description = row.description || '';
    formatted.variants = variants.map((v: any) => ({
      size: v.size,
      price: Number(v.price ?? price),
      in_stock: Number(v.stock_quantity) > 0,
      stock_quantity: Number(v.stock_quantity),
    }));
  }

  return formatted;
}

// GET /store/ai/catalogue
// Read-only customer-facing product search & filtering for WAAK Concierge
router.get('/catalogue', async (req: Request, res: Response) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const occasion = typeof req.query.occasion === 'string' ? req.query.occasion.trim() : '';
    const fabric = typeof req.query.fabric === 'string' ? req.query.fabric.trim() : '';
    const colour = typeof req.query.colour === 'string' ? req.query.colour.trim() : '';
    const size = typeof req.query.size === 'string' ? req.query.size.trim() : '';
    const minPrice = req.query.min_price !== undefined ? Number(req.query.min_price) : null;
    const maxPrice = req.query.max_price !== undefined ? Number(req.query.max_price) : null;
    const rawLimit = req.query.limit !== undefined ? parseInt(String(req.query.limit), 10) : 10;
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 20) : 10;

    const whereClauses: string[] = [
      'COALESCE(p.is_published, TRUE) = TRUE',
      "p.id <> 'waak-new-test'",
    ];
    const values: any[] = [];

    if (q) {
      values.push(`%${q}%`);
      const idx = values.length;
      whereClauses.push(
        `(p.title ILIKE $${idx} OR COALESCE(p.subtitle, '') ILIKE $${idx} OR COALESCE(p.description, '') ILIKE $${idx} OR COALESCE(p.category, '') ILIKE $${idx} OR COALESCE(p.occasion, '') ILIKE $${idx} OR COALESCE(p.fabric, '') ILIKE $${idx} OR COALESCE(p.colour, '') ILIKE $${idx})`
      );
    }

    if (category && category.toLowerCase() !== 'all') {
      values.push(`%${category}%`);
      whereClauses.push(`p.category ILIKE $${values.length}`);
    }

    if (occasion && occasion.toLowerCase() !== 'all') {
      values.push(`%${occasion}%`);
      whereClauses.push(`p.occasion ILIKE $${values.length}`);
    }

    if (fabric) {
      values.push(`%${fabric}%`);
      whereClauses.push(`COALESCE(p.fabric, '') ILIKE $${values.length}`);
    }

    if (colour) {
      values.push(`%${colour}%`);
      whereClauses.push(`COALESCE(p.colour, '') ILIKE $${values.length}`);
    }

    if (minPrice !== null && Number.isFinite(minPrice) && minPrice >= 0) {
      values.push(minPrice);
      whereClauses.push(`p.price >= $${values.length}`);
    }

    if (maxPrice !== null && Number.isFinite(maxPrice) && maxPrice >= 0) {
      values.push(maxPrice);
      whereClauses.push(`p.price <= $${values.length}`);
    }

    if (size) {
      values.push(size);
      whereClauses.push(
        `EXISTS (SELECT 1 FROM product_variants sv WHERE sv.product_id = p.id AND LOWER(sv.size) = LOWER($${values.length}) AND sv.stock_quantity > 0)`
      );
    }

    values.push(limit);
    const limitIdx = values.length;

    const query = `
      SELECT p.id, p.title, p.subtitle, p.description, p.price, p.compare_at_price, p.original_price,
             p.category, p.occasion, p.fabric, p.colour, p.thumbnail,
             COALESCE(
               json_agg(
                 json_build_object(
                   'size', v.size,
                   'stock_quantity', v.stock_quantity,
                   'price', COALESCE(v.price, p.price)
                 ) ORDER BY v.size ASC
               ) FILTER (WHERE v.id IS NOT NULL), '[]'
             ) as variants
      FROM products p
      LEFT JOIN product_variants v ON v.product_id = p.id
      WHERE ${whereClauses.join(' AND ')}
      GROUP BY p.id
      ORDER BY p.price ASC, p.created_at ASC
      LIMIT $${limitIdx}
    `;

    const result = await pool.query(query, values);
    const products = result.rows.map((row) => formatAiProduct(row, false));

    res.json({
      count: products.length,
      products,
    });
  } catch (err) {
    console.error('AI catalogue query error:', err);
    res.status(500).json({ error: 'Failed to retrieve catalogue' });
  }
});

// GET /store/ai/products/:id
// Read-only single published product lookup for WAAK Concierge
router.get('/products/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id || '').trim();
    if (!id || id === 'waak-new-test') {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    const query = `
      SELECT p.id, p.title, p.subtitle, p.description, p.price, p.compare_at_price, p.original_price,
             p.category, p.occasion, p.fabric, p.colour, p.thumbnail,
             COALESCE(
               json_agg(
                 json_build_object(
                   'size', v.size,
                   'stock_quantity', v.stock_quantity,
                   'price', COALESCE(v.price, p.price)
                 ) ORDER BY v.size ASC
               ) FILTER (WHERE v.id IS NOT NULL), '[]'
             ) as variants
      FROM products p
      LEFT JOIN product_variants v ON v.product_id = p.id
      WHERE (p.id = $1 OR p.slug = $1)
        AND COALESCE(p.is_published, TRUE) = TRUE
        AND p.id <> 'waak-new-test'
      GROUP BY p.id
      LIMIT 1
    `;

    const result = await pool.query(query, [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    res.json({ product: formatAiProduct(result.rows[0], true) });
  } catch (err) {
    console.error('AI product detail error:', err);
    res.status(500).json({ error: 'Failed to retrieve product details' });
  }
});

// GET /store/ai/business-info
// Read-only live CMS settings, active categories/sizes & verified policy/payment status
router.get('/business-info', async (_req: Request, res: Response) => {
  try {
    const [settings, catRes, sizeRes] = await Promise.all([
      getPublishedSettings(),
      pool.query('SELECT name, slug, description FROM categories WHERE is_active = TRUE ORDER BY display_order ASC, name ASC'),
      pool.query('SELECT label, chest_inches FROM master_sizes WHERE is_active = TRUE ORDER BY display_order ASC, label ASC'),
    ]);

    res.json({
      brand_name: settings?.brand_name || 'WAAK Occasionwear',
      storefront_url: STOREFRONT_BASE_URL,
      contact_email: settings?.contact_email || 'atelier@waak.in',
      contact_phone: settings?.contact_phone || '+91 98100 00000',
      physical_address: settings?.business_address || settings?.physical_address || '37, Furniture Market, Gandhi Nagar, Delhi – 110033',
      active_categories: catRes.rows,
      active_sizes: sizeRes.rows,
      capabilities: {
        online_payments_available: false,
        payment_status_message: 'Online payment gateway (Razorpay) is currently pending activation. Please contact the WAAK Atelier Concierge to reserve your garment.',
        shipment_tracking_available: false,
        shipping_status_message: 'Automated courier tracking (Shiprocket) is pending integration.',
        legal_policies_status: 'pending_final_publication',
        legal_policies_message: 'Return, exchange, shipping, and privacy policies are currently pending final corporate approval and publication.',
      },
    });
  } catch (err) {
    console.error('AI business info error:', err);
    res.status(500).json({ error: 'Failed to retrieve business information' });
  }
});

export default router;
