import { Router } from 'express';
import pool from '../db/pool.js';
import { generateId } from '../utils/generateId.js';
import { EMAIL_REGEX } from '../utils/flightValidation.js';

const router = Router();

const TICKET_DETAIL_SELECT = `
  SELECT
    t.ticket_id,
    t.passenger_name,
    t.passenger_surname,
    t.passenger_email,
    t.seat_number,
    t.created_at,
    f.flight_id,
    f.departure_time,
    f.arrival_time,
    f.price,
    fc.city_name AS from_city_name,
    tc.city_name AS to_city_name
  FROM ticket t
  JOIN flight f ON t.flight_id = f.flight_id
  JOIN city fc ON f.from_city = fc.city_id
  JOIN city tc ON f.to_city = tc.city_id
  WHERE t.ticket_id = ?
`;

function isDuplicateKeyError(err) {
  return err.code === 'ER_DUP_ENTRY' || err.errno === 1062;
}

async function safeRollback(client) {
  try {
    await client.rollback();
  } catch {
    /* aktif transaction yoksa yoksay */
  }
}

/** POST /tickets — bilet satın alma */
router.post('/', async (req, res) => {
  const { passenger_name, passenger_surname, passenger_email, flight_id, seat_number } = req.body;

  if (!passenger_name?.trim() || !passenger_surname?.trim() || !passenger_email?.trim() || !flight_id) {
    return res.status(400).json({
      error: 'passenger_name, passenger_surname, passenger_email ve flight_id zorunludur.',
    });
  }

  if (!EMAIL_REGEX.test(passenger_email.trim())) {
    return res.status(400).json({ error: 'Geçerli bir e-posta adresi girin.' });
  }

  const seatValue =
    seat_number != null && String(seat_number).trim() !== ''
      ? String(seat_number).trim()
      : null;

  const ticketId = generateId();
  const flightIdStr = String(flight_id);
  const client = await pool.connect();
  let transactionOpen = false;

  try {
    await client.beginTransaction();
    transactionOpen = true;

    const flightResult = await client.query(
      'SELECT * FROM flight WHERE flight_id = ? FOR UPDATE',
      [flightIdStr]
    );

    if (flightResult.rows.length === 0) {
      await safeRollback(client);
      transactionOpen = false;
      return res.status(404).json({ error: 'Uçuş bulunamadı.' });
    }

    const flight = flightResult.rows[0];

    if (Number(flight.seats_available) <= 0) {
      await safeRollback(client);
      transactionOpen = false;
      return res.status(400).json({ error: 'Bu uçuşta boş koltuk kalmadı.' });
    }

    if (seatValue) {
      const seatTaken = await client.query(
        'SELECT ticket_id FROM ticket WHERE flight_id = ? AND seat_number = ?',
        [flightIdStr, seatValue]
      );

      if (seatTaken.rows.length > 0) {
        await safeRollback(client);
        transactionOpen = false;
        return res.status(409).json({ error: 'Bu koltuk dolu.' });
      }
    }

    await client.query(
      `INSERT INTO ticket (ticket_id, passenger_name, passenger_surname, passenger_email, flight_id, seat_number)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        ticketId,
        passenger_name.trim(),
        passenger_surname.trim(),
        passenger_email.trim().toLowerCase(),
        flightIdStr,
        seatValue,
      ]
    );

    await client.query(
      'UPDATE flight SET seats_available = seats_available - 1 WHERE flight_id = ?',
      [flightIdStr]
    );

    const detail = await client.query(TICKET_DETAIL_SELECT, [ticketId]);

    await client.commit();
    transactionOpen = false;

    res.status(201).json(detail.rows[0]);
  } catch (err) {
    if (transactionOpen) {
      await safeRollback(client);
    }

    console.error('Bilet oluşturma hatası:', err);

    if (isDuplicateKeyError(err)) {
      return res.status(409).json({ error: 'Bu koltuk zaten rezerve edilmiş.' });
    }

    const sqlDetail = err.sqlMessage || err.message;
    res.status(500).json({
      error: sqlDetail
        ? `Bilet oluşturulamadı: ${sqlDetail}`
        : 'Bilet oluşturulamadı.',
    });
  } finally {
    client.release();
  }
});

export default router;
