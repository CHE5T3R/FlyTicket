import bcrypt from 'bcrypt';
import pool from './pool.js';

/** Türkiye'nin 81 ili — plaka sırasına göre (city_id = '01' … '81') */
const TURKEY_CITIES = [
  'Adana',
  'Adıyaman',
  'Afyonkarahisar',
  'Ağrı',
  'Amasya',
  'Ankara',
  'Antalya',
  'Artvin',
  'Aydın',
  'Balıkesir',
  'Bilecik',
  'Bingöl',
  'Bitlis',
  'Bolu',
  'Burdur',
  'Bursa',
  'Çanakkale',
  'Çankırı',
  'Çorum',
  'Denizli',
  'Diyarbakır',
  'Edirne',
  'Elazığ',
  'Erzincan',
  'Erzurum',
  'Eskişehir',
  'Gaziantep',
  'Giresun',
  'Gümüşhane',
  'Hakkari',
  'Hatay',
  'Isparta',
  'Mersin',
  'İstanbul',
  'İzmir',
  'Kars',
  'Kastamonu',
  'Kayseri',
  'Kırklareli',
  'Kırşehir',
  'Kocaeli',
  'Konya',
  'Kütahya',
  'Malatya',
  'Manisa',
  'Kahramanmaraş',
  'Mardin',
  'Muğla',
  'Muş',
  'Nevşehir',
  'Niğde',
  'Ordu',
  'Rize',
  'Sakarya',
  'Samsun',
  'Siirt',
  'Sinop',
  'Sivas',
  'Tekirdağ',
  'Tokat',
  'Trabzon',
  'Tunceli',
  'Şanlıurfa',
  'Uşak',
  'Van',
  'Yozgat',
  'Zonguldak',
  'Aksaray',
  'Bayburt',
  'Karaman',
  'Kırıkkale',
  'Batman',
  'Şırnak',
  'Bartın',
  'Ardahan',
  'Iğdır',
  'Yalova',
  'Karabük',
  'Kilis',
  'Osmaniye',
  'Düzce',
];

function plateCode(index) {
  return String(index + 1).padStart(2, '0');
}

async function safeRollback(client) {
  try {
    await client.rollback();
  } catch {
    /* ignore */
  }
}

async function seedCities() {
  const client = await pool.connect();
  let transactionOpen = false;

  try {
    await client.beginTransaction();
    transactionOpen = true;

    for (let i = 0; i < TURKEY_CITIES.length; i++) {
      const cityId = plateCode(i);
      const cityName = TURKEY_CITIES[i];
      await client.query('INSERT IGNORE INTO city (city_id, city_name) VALUES (?, ?)', [
        cityId,
        cityName,
      ]);
    }

    const { rows } = await client.query('SELECT COUNT(*) AS count FROM city');
    console.log(`Şehirler yüklendi. Toplam kayıt: ${Number(rows[0].count)}`);

    await client.commit();
    transactionOpen = false;
  } catch (err) {
    if (transactionOpen) {
      await safeRollback(client);
    }
    throw err;
  } finally {
    client.release();
  }
}

async function seedAdmin() {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const plainPassword = process.env.ADMIN_PASSWORD || '123456';
  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  await pool.query('INSERT IGNORE INTO admin (username, password) VALUES (?, ?)', [
    username,
    hashedPassword,
  ]);

  console.log(`Varsayılan admin: kullanıcı adı "${username}" (şifre .env veya admin123)`);
}

async function seed() {
  try {
    await seedCities();
    await seedAdmin();
    console.log('Seed işlemi tamamlandı.');
  } catch (err) {
    console.error('Seed hatası:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();
