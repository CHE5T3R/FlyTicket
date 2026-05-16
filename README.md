# FlyTicket - Uçuş Rezervasyon Sistemi

## Proje Bilgileri
- **Geliştirici:** Doğukan Sandıkçı
- **Teknoloji Yığını:** Node.js, Express (Backend) | React, Vite/Create-React-App (Frontend) | MySQL (Veritabanı)

## Kurulum ve Çalıştırma Adımları

### 1. Veritabanı Kurulumu
1. Bilgisayarınızda XAMPP veya MySQL Server'ın çalıştığından emin olun (Port: 3306).
2. Bir veritabanı yönetim arayüzü (phpMyAdmin veya MySQL Workbench) açarak `flyticket` adında yeni bir şema (database) oluşturun.
3. Proje klasöründe yer alan `flyticket.sql` (veya flyticket_db.sql) dosyasını bu veritabanına içe aktarın (Import). 
*Not: Şehir tablosunda Türkiye'nin 81 ili plaka kodlarıyla string formatında yüklü gelecektir.*

### 2. Backend Kurulumu
1. `backend` klasörüne girin: `cd backend`
2. Bağımlılıkları yükleyin: `npm install`
3. Klasör içindeki `.env` dosyasını açarak kendi yerel MySQL kullanıcı adı ve şifrenizi girin (Varsayılan XAMPP ayarı için: `DATABASE_URL=mysql://root:@localhost:3306/flyticket`).
4. Sunucuyu başlatın: `npm run dev` (veya `node index.js`)

### 3. Frontend Kurulumu
1. Yeni bir terminal açıp `frontend` klasörüne girin: `cd frontend`
2. Bağımlılıkları yükleyin: `npm install`
3. Arayüzü başlatın: `npm run dev` (veya `npm start`)
4. Tarayıcıda açılan yerel adrese (Örn: `http://localhost:5173`) giderek projeyi test edebilirsiniz.

## Test Bilgileri
- **Admin Paneli Giriş Bilgileri:**
  - **Kullanıcı Adı:** admin
  - **Şifre:** 123456

## Önemli Validasyon Kuralları (Hocanın Dikkatine)
- Aynı şehirden aynı dakika içinde birden fazla uçuş kalkamaz veya aynı şehre aynı dakika içinde birden fazla uçuş varamaz (Uçuş Çakışma Önleme Algoritması veritabanı seviyesinde `STORED GENERATED` sütunlar ve `UNIQUE INDEX` ile güvenceye alınmıştır).
- Bir bilet satın alındığında ilgili uçuşun boş koltuk sayısı (`seats_available`) otomatik olarak 1 azalmaktadır.
