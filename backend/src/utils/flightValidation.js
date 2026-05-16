import pool from '../db/pool.js';

/** Generated sütunlarla aynı: saniyeyi sıfırlayarak dakikaya indirgeme */
const MINUTE_OF_PARAM = '? - INTERVAL SECOND(?) SECOND';

/**
 * Aynı şehirden aynı dakikada başka uçuş var mı?
 */
export async function hasDepartureConflict(fromCityId, departureTime, excludeFlightId = null) {
  const params = [fromCityId, departureTime, departureTime];
  let excludeClause = '';

  if (excludeFlightId) {
    excludeClause = 'AND flight_id <> ?';
    params.push(excludeFlightId);
  }

  const { rows } = await pool.query(
    `SELECT flight_id FROM flight
     WHERE from_city = ?
       AND departure_minute = (${MINUTE_OF_PARAM})
       ${excludeClause}
     LIMIT 1`,
    params
  );

  return rows.length > 0;
}

/**
 * Aynı şehre aynı dakikada başka uçuş var mı?
 */
export async function hasArrivalConflict(toCityId, arrivalTime, excludeFlightId = null) {
  const params = [toCityId, arrivalTime, arrivalTime];
  let excludeClause = '';

  if (excludeFlightId) {
    excludeClause = 'AND flight_id <> ?';
    params.push(excludeFlightId);
  }

  const { rows } = await pool.query(
    `SELECT flight_id FROM flight
     WHERE to_city = ?
       AND arrival_minute = (${MINUTE_OF_PARAM})
       ${excludeClause}
     LIMIT 1`,
    params
  );

  return rows.length > 0;
}

export function validateFlightTimes(departureTime, arrivalTime) {
  const departure = new Date(departureTime);
  const arrival = new Date(arrivalTime);

  if (Number.isNaN(departure.getTime()) || Number.isNaN(arrival.getTime())) {
    return 'Geçersiz kalkış veya varış zamanı.';
  }

  if (arrival <= departure) {
    return 'Varış zamanı kalkış zamanından sonra olmalıdır.';
  }

  return null;
}

export async function cityExists(cityId) {
  const { rows } = await pool.query('SELECT city_id FROM city WHERE city_id = ?', [cityId]);
  return rows.length > 0;
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
