import { Router } from 'express';
import pool from '../db/pool.js';

const router = Router();

/** Şehir listesi (arama formları için) */
router.get('/', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT city_id, city_name FROM city ORDER BY city_name ASC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Şehirler yüklenemedi.' });
  }
});

export default router;
