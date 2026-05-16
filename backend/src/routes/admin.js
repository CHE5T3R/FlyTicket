import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../db/pool.js';

const router = Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Kullanıcı adı ve şifre zorunludur.' });
  }

  try {
    const { rows } = await pool.query('SELECT username, password FROM admin WHERE username = ?', [
      username.trim(),
    ]);

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
    }

    const admin = rows[0];
    const passwordMatch = await bcrypt.compare(password, admin.password);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
    }

    const token = jwt.sign({ username: admin.username }, process.env.JWT_SECRET, {
      expiresIn: '8h',
    });

    res.json({
      token,
      username: admin.username,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Giriş işlemi başarısız.' });
  }
});

export default router;
