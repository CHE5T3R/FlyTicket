import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

const cities = [
  'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Amasya', 'Ankara', 'Antalya', 'Artvin', 'Aydın',
  'Balıkesir', 'Bilecik', 'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çankırı',
  'Çorum', 'Denizli', 'Diyarbakır', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum', 'Eskişehir',
  'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkari', 'Hatay', 'Isparta', 'Mersin', 'İstanbul', 'İzmir',
  'Kars', 'Kastamonu', 'Kayseri', 'Kırklareli', 'Kırşehir', 'Kocaeli', 'Konya', 'Kütahya', 'Malatya',
  'Manisa', 'Kahramanmaraş', 'Mardin', 'Muğla', 'Muş', 'Nevşehir', 'Niğde', 'Ordu', 'Rize', 'Sakarya',
  'Samsun', 'Siirt', 'Sinop', 'Sivas', 'Tekirdağ', 'Tokat', 'Trabzon', 'Tunceli', 'Şanlıurfa', 'Uşak',
  'Van', 'Yozgat', 'Zonguldak', 'Aksaray', 'Bayburt', 'Karaman', 'Kırıkkale', 'Batman', 'Şırnak',
  'Bartın', 'Ardahan', 'Iğdır', 'Yalova', 'Karabük', 'Kilis', 'Osmaniye', 'Düzce',
];

const schema = fs.readFileSync(path.join(root, 'backend/src/db/schema.sql'), 'utf8');
const adminHash = '$2b$10$p0hXIf9RQemkCT2qzFNJR.LnWXU.uZt4AYYQAVjforpYhRBMogNw.';

const cityInserts = cities
  .map((name, i) => {
    const id = String(i + 1).padStart(2, '0');
    const safeName = name.replace(/'/g, "''");
    return `INSERT IGNORE INTO city (city_id, city_name) VALUES ('${id}', '${safeName}');`;
  })
  .join('\n');

const sql = `-- FlyTicket veritabanı kurulum dosyası
-- Import: phpMyAdmin veya MySQL Workbench ile flyticket veritabanına aktarın

CREATE DATABASE IF NOT EXISTS flyticket CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE flyticket;

${schema}

${cityInserts}

-- Admin (kullanıcı: admin, şifre: 123456)
INSERT IGNORE INTO admin (username, password) VALUES ('admin', '${adminHash}');
`;

fs.writeFileSync(path.join(root, 'flyticket.sql'), sql);
console.log('flyticket.sql oluşturuldu.');
