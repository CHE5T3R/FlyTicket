import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './db/pool.js';
import flightsRouter from './routes/flights.js';
import ticketsRouter from './routes/tickets.js';
import adminRouter from './routes/admin.js';
import citiesRouter from './routes/cities.js';

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.warn('UYARI: JWT_SECRET tanımlı değil. Admin girişi çalışmayacaktır.');
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', message: 'FlyTicket API çalışıyor' });
  } catch {
    res.status(503).json({ status: 'error', message: 'Veritabanı bağlantısı yok' });
  }
});

app.use('/api/cities', citiesRouter);
app.use('/api/flights', flightsRouter);
app.use('/api/tickets', ticketsRouter);
app.use('/api/admin', adminRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint bulunamadı.' });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Sunucu hatası.' });
});

app.listen(PORT, () => {
  console.log(`FlyTicket API http://localhost:${PORT} adresinde dinliyor`);
});
