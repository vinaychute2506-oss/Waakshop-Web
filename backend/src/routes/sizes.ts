import { Router, Request, Response } from 'express';
import { pool } from '../db';

const router = Router();

// GET /store/sizes or /api/sizes
router.get('/', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT s.*
      FROM sizes s
      WHERE s.is_active = TRUE
      ORDER BY s.display_order ASC, s.label ASC
    `);

    res.json({ sizes: result.rows, count: result.rows.length });
  } catch (error: any) {
    console.error('Sizes fetch error:', error);
    res.status(500).json({ error: 'Failed to retrieve sizes' });
  }
});

export default router;
