import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

if (!process.env.DATABASE_URL) {
  console.error('HATA: DATABASE_URL .env dosyasında tanımlı değil.');
  process.exit(1);
}

function createMysqlPool(databaseUrl) {
  const u = new URL(databaseUrl);

  if (u.protocol !== 'mysql:') {
    console.error('HATA: DATABASE_URL mysql:// ile başlamalıdır (PostgreSQL URL kullanılamaz).');
    process.exit(1);
  }

  return mysql.createPool({
    host: u.hostname,
    port: u.port ? Number(u.port) : 3306,
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.replace(/^\//, '') || undefined,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    dateStrings: false,
  });
}

const rawPool = createMysqlPool(process.env.DATABASE_URL);

function normalizeParams(params) {
  if (!params || params.length === 0) return params;
  return params.map((p) => (p === undefined ? null : p));
}

function formatQueryResult(result) {
  if (Array.isArray(result)) {
    return { rows: result };
  }
  return {
    rows: [],
    insertId: result.insertId,
    affectedRows: result.affectedRows,
    rowCount: result.affectedRows,
  };
}

const pool = {
  async query(sql, params = []) {
    const [result] = await rawPool.execute(sql, normalizeParams(params));
    return formatQueryResult(result);
  },

  async connect() {
    const conn = await rawPool.getConnection();

    return {
      async query(sql, params = []) {
        const [result] = await conn.execute(sql, normalizeParams(params));
        return formatQueryResult(result);
      },
      async beginTransaction() {
        await conn.beginTransaction();
      },
      async commit() {
        await conn.commit();
      },
      async rollback() {
        await conn.rollback();
      },
      release() {
        conn.release();
      },
    };
  },

  async end() {
    await rawPool.end();
  },
};

export default pool;
