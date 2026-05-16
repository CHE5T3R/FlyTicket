-- FlyTicket veritabanı kurulum dosyası
-- Import: phpMyAdmin veya MySQL Workbench ile flyticket veritabanına aktarın

CREATE DATABASE IF NOT EXISTS flyticket CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE flyticket;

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


INSERT IGNORE INTO city (city_id, city_name) VALUES ('01', 'Adana');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('02', 'Adıyaman');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('03', 'Afyonkarahisar');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('04', 'Ağrı');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('05', 'Amasya');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('06', 'Ankara');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('07', 'Antalya');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('08', 'Artvin');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('09', 'Aydın');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('10', 'Balıkesir');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('11', 'Bilecik');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('12', 'Bingöl');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('13', 'Bitlis');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('14', 'Bolu');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('15', 'Burdur');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('16', 'Bursa');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('17', 'Çanakkale');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('18', 'Çankırı');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('19', 'Çorum');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('20', 'Denizli');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('21', 'Diyarbakır');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('22', 'Edirne');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('23', 'Elazığ');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('24', 'Erzincan');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('25', 'Erzurum');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('26', 'Eskişehir');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('27', 'Gaziantep');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('28', 'Giresun');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('29', 'Gümüşhane');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('30', 'Hakkari');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('31', 'Hatay');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('32', 'Isparta');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('33', 'Mersin');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('34', 'İstanbul');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('35', 'İzmir');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('36', 'Kars');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('37', 'Kastamonu');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('38', 'Kayseri');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('39', 'Kırklareli');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('40', 'Kırşehir');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('41', 'Kocaeli');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('42', 'Konya');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('43', 'Kütahya');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('44', 'Malatya');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('45', 'Manisa');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('46', 'Kahramanmaraş');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('47', 'Mardin');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('48', 'Muğla');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('49', 'Muş');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('50', 'Nevşehir');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('51', 'Niğde');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('52', 'Ordu');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('53', 'Rize');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('54', 'Sakarya');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('55', 'Samsun');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('56', 'Siirt');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('57', 'Sinop');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('58', 'Sivas');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('59', 'Tekirdağ');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('60', 'Tokat');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('61', 'Trabzon');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('62', 'Tunceli');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('63', 'Şanlıurfa');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('64', 'Uşak');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('65', 'Van');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('66', 'Yozgat');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('67', 'Zonguldak');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('68', 'Aksaray');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('69', 'Bayburt');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('70', 'Karaman');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('71', 'Kırıkkale');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('72', 'Batman');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('73', 'Şırnak');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('74', 'Bartın');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('75', 'Ardahan');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('76', 'Iğdır');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('77', 'Yalova');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('78', 'Karabük');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('79', 'Kilis');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('80', 'Osmaniye');
INSERT IGNORE INTO city (city_id, city_name) VALUES ('81', 'Düzce');

-- Admin (kullanıcı: admin, şifre: 123456)
INSERT IGNORE INTO admin (username, password) VALUES ('admin', '$2b$10$p0hXIf9RQemkCT2qzFNJR.LnWXU.uZt4AYYQAVjforpYhRBMogNw.');
