import { Router, Request, Response } from 'express';
import { pool } from '../db';

const router = Router();

// GET /store/categories or /api/categories
router.get('/', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT c.*,
        COUNT(p.id)::integer as product_count
      FROM categories c
      LEFT JOIN products p ON p.category = c.name AND COALESCE(p.is_published, TRUE) = TRUE
      WHERE c.is_active = TRUE
      GROUP BY c.id
      ORDER BY c.display_order ASC, c.name ASC
    `);

    res.json({ categories: result.rows, count: result.rows.length });
  } catch (error: any) {
    console.error('Categories fetch error:', error);
    res.status(500).json({ error: 'Failed to retrieve categories' });
  }
});

export default router;
