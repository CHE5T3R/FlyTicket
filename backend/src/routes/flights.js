import { Router } from 'express';
import pool from '../db/pool.js';
import { requireAdmin } from '../middleware/auth.js';
import { generateId } from '../utils/generateId.js';
import {
  hasDepartureConflict,
  hasArrivalConflict,
  validateFlightTimes,
  cityExists,
} from '../utils/flightValidation.js';

const router = Router();

const FLIGHT_SELECT = `
  SELECT
    f.flight_id,
    f.from_city,
    fc.city_name AS from_city_name,
    f.to_city,
    tc.city_name AS to_city_name,
    f.departure_time,
    f.arrival_time,
    f.price,
    f.seats_total,
    f.seats_available
  FROM flight f
  JOIN city fc ON f.from_city = fc.city_id
  JOIN city tc ON f.to_city = tc.city_id
`;

function isDuplicateKeyError(err) {
  return err.code === 'ER_DUP_ENTRY' || err.errno === 1062;
}

async function assertNoScheduleConflicts({ from_city, to_city, departure_time, arrival_time, excludeFlightId }) {
  if (String(from_city) === String(to_city)) {
    return 'Kalkış ve varış şehri aynı olamaz.';
  }

  const timeError = validateFlightTimes(departure_time, arrival_time);
  if (timeError) return timeError;

  if (!(await cityExists(from_city))) {
    return 'Kalkış şehri bulunamadı.';
  }
  if (!(await cityExists(to_city))) {
    return 'Varış şehri bulunamadı.';
  }

  if (await hasDepartureConflict(from_city, departure_time, excludeFlightId)) {
    return 'Bu şehirden aynı dakikada başka bir uçuş kalkıyor.';
  }

  if (await hasArrivalConflict(to_city, arrival_time, excludeFlightId)) {
    return 'Bu şehre aynı dakikada başka bir uçuş varıyor.';
  }

  return null;
}

/** GET /flights — listeleme ve arama (from_city, to_city, date=YYYY-MM-DD) */
router.get('/', async (req, res) => {
  const { from_city, to_city, date } = req.query;
  const conditions = [];
  const params = [];

  if (from_city) {
    params.push(String(from_city));
    conditions.push('f.from_city = ?');
  }

  if (to_city) {
    params.push(String(to_city));
    conditions.push('f.to_city = ?');
  }

  if (date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Tarih formatı YYYY-MM-DD olmalıdır.' });
    }
    params.push(date);
    conditions.push('DATE(f.departure_time) = ?');
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const { rows } = await pool.query(
      `${FLIGHT_SELECT} ${whereClause} ORDER BY f.departure_time ASC`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Uçuşlar listelenemedi.' });
  }
});

/** GET /flights/:id — tek uçuş detayı */
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(`${FLIGHT_SELECT} WHERE f.flight_id = ?`, [req.params.id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Uçuş bulunamadı.' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Uçuş getirilemedi.' });
  }
});

/** POST /flights — yeni uçuş (admin) */
router.post('/', requireAdmin, async (req, res) => {
  const {
    from_city,
    to_city,
    departure_time,
    arrival_time,
    price,
    seats_total,
    seats_available,
  } = req.body;

  if (!from_city || !to_city || !departure_time || !arrival_time || price == null || !seats_total) {
    return res.status(400).json({
      error: 'from_city, to_city, departure_time, arrival_time, price ve seats_total zorunludur.',
    });
  }

  const seatsTotal = Number(seats_total);
  const seatsAvail = seats_available != null ? Number(seats_available) : seatsTotal;

  if (seatsTotal <= 0 || seatsAvail < 0 || seatsAvail > seatsTotal) {
    return res.status(400).json({ error: 'Koltuk sayıları geçersiz.' });
  }

  if (Number(price) < 0) {
    return res.status(400).json({ error: 'Fiyat negatif olamaz.' });
  }

  const conflictError = await assertNoScheduleConflicts({
    from_city: String(from_city),
    to_city: String(to_city),
    departure_time,
    arrival_time,
  });

  if (conflictError) {
    return res.status(409).json({ error: conflictError });
  }

  const flightId = generateId();

  try {
    await pool.query(
      `INSERT INTO flight (flight_id, from_city, to_city, departure_time, arrival_time, price, seats_total, seats_available)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        flightId,
        String(from_city),
        String(to_city),
        departure_time,
        arrival_time,
        price,
        seatsTotal,
        seatsAvail,
      ]
    );

    const created = await pool.query(`${FLIGHT_SELECT} WHERE f.flight_id = ?`, [flightId]);
    res.status(201).json(created.rows[0]);
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      return res.status(409).json({ error: 'Uçuş programı çakışıyor (veritabanı kısıtı).' });
    }
    console.error(err);
    res.status(500).json({ error: 'Uçuş eklenemedi.' });
  }
});

/** PUT /flights/:id — güncelleme (admin) */
router.put('/:id', requireAdmin, async (req, res) => {
  const flightId = req.params.id;

  try {
    const existing = await pool.query('SELECT * FROM flight WHERE flight_id = ?', [flightId]);

    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Uçuş bulunamadı.' });
    }

    const current = existing.rows[0];
    const from_city = req.body.from_city != null ? String(req.body.from_city) : current.from_city;
    const to_city = req.body.to_city != null ? String(req.body.to_city) : current.to_city;
    const departure_time = req.body.departure_time ?? current.departure_time;
    const arrival_time = req.body.arrival_time ?? current.arrival_time;
    const price = req.body.price ?? current.price;
    const seats_total = req.body.seats_total ?? current.seats_total;
    let seats_available = req.body.seats_available ?? current.seats_available;

    const seatsTotal = Number(seats_total);
    seats_available = Number(seats_available);

    const soldResult = await pool.query(
      'SELECT COUNT(*) AS count FROM ticket WHERE flight_id = ?',
      [flightId]
    );
    const soldSeats = Number(soldResult.rows[0].count);

    if (seatsTotal < soldSeats) {
      return res.status(400).json({
        error: `Toplam koltuk, satılmış bilet sayısından (${soldSeats}) az olamaz.`,
      });
    }

    if (seats_available > seatsTotal) {
      seats_available = seatsTotal;
    }

    const conflictError = await assertNoScheduleConflicts({
      from_city,
      to_city,
      departure_time,
      arrival_time,
      excludeFlightId: flightId,
    });

    if (conflictError) {
      return res.status(409).json({ error: conflictError });
    }

    await pool.query(
      `UPDATE flight SET
         from_city = ?,
         to_city = ?,
         departure_time = ?,
         arrival_time = ?,
         price = ?,
         seats_total = ?,
         seats_available = ?
       WHERE flight_id = ?`,
      [from_city, to_city, departure_time, arrival_time, price, seatsTotal, seats_available, flightId]
    );

    const updated = await pool.query(`${FLIGHT_SELECT} WHERE f.flight_id = ?`, [flightId]);
    res.json(updated.rows[0]);
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      return res.status(409).json({ error: 'Uçuş programı çakışıyor (veritabanı kısıtı).' });
    }
    console.error(err);
    res.status(500).json({ error: 'Uçuş güncellenemedi.' });
  }
});

/** DELETE /flights/:id — silme (admin) */
router.delete('/:id', requireAdmin, async (req, res) => {
  const flightId = req.params.id;

  try {
    const ticketCheck = await pool.query(
      'SELECT COUNT(*) AS count FROM ticket WHERE flight_id = ?',
      [flightId]
    );

    if (Number(ticketCheck.rows[0].count) > 0) {
      return res.status(400).json({
        error: 'Bu uçuşa ait biletler var. Önce biletleri iptal etmeniz gerekir.',
      });
    }

    const result = await pool.query('DELETE FROM flight WHERE flight_id = ?', [flightId]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Uçuş bulunamadı.' });
    }

    res.json({ message: 'Uçuş silindi.', flight_id: flightId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Uçuş silinemedi.' });
  }
});

export default router;
