-- FlyTicket şeması (MySQL 8.0+, InnoDB)
-- ID alanları: VARCHAR (PDF gereksinimi)
-- Dakika bazlı benzersizlik: STORED generated sütunlar + UNIQUE INDEX

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS city (
  city_id VARCHAR(10) NOT NULL,
  city_name VARCHAR(100) NOT NULL,
  PRIMARY KEY (city_id),
  UNIQUE KEY uk_city_name (city_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS flight (
  flight_id VARCHAR(36) NOT NULL,
  from_city VARCHAR(10) NOT NULL,
  to_city VARCHAR(10) NOT NULL,
  departure_time DATETIME NOT NULL,
  arrival_time DATETIME NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  seats_total INT UNSIGNED NOT NULL,
  seats_available INT UNSIGNED NOT NULL,
  departure_minute DATETIME
    GENERATED ALWAYS AS (
      departure_time - INTERVAL SECOND(departure_time) SECOND
    ) STORED,
  arrival_minute DATETIME
    GENERATED ALWAYS AS (
      arrival_time - INTERVAL SECOND(arrival_time) SECOND
    ) STORED,
  PRIMARY KEY (flight_id),
  CONSTRAINT fk_flight_from_city FOREIGN KEY (from_city) REFERENCES city (city_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_flight_to_city FOREIGN KEY (to_city) REFERENCES city (city_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_flight_price CHECK (price >= 0),
  CONSTRAINT chk_flight_seats_total CHECK (seats_total > 0),
  CONSTRAINT chk_flight_seats_avail CHECK (seats_available >= 0),
  CONSTRAINT flight_different_cities CHECK (from_city <> to_city),
  CONSTRAINT flight_seats_logic CHECK (seats_available <= seats_total),
  UNIQUE KEY uk_flight_departure_from (from_city, departure_minute),
  UNIQUE KEY uk_flight_arrival_to (to_city, arrival_minute)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ticket (
  ticket_id VARCHAR(36) NOT NULL,
  passenger_name VARCHAR(100) NOT NULL,
  passenger_surname VARCHAR(100) NOT NULL,
  passenger_email VARCHAR(255) NOT NULL,
  flight_id VARCHAR(36) NOT NULL,
  seat_number VARCHAR(20) NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (ticket_id),
  -- seat_number opsiyonel: UNIQUE (flight_id, seat_number) yok, kontrol backend'de
  CONSTRAINT fk_ticket_flight FOREIGN KEY (flight_id) REFERENCES flight (flight_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin (
  username VARCHAR(50) NOT NULL,
  password VARCHAR(255) NOT NULL,
  PRIMARY KEY (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
