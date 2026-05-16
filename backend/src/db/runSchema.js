import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from './pool.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Yorumları kaldırır (-- satır içi ve /* blok *\/). */
function stripSqlComments(sql) {
  return sql
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/--[^\r\n]*/g, '');
}

/** MySQL/MariaDB tek execute ile çoklu ifade çalıştırmaz; güvenli şekilde böler. */
function splitSqlStatements(sql) {
  return stripSqlComments(sql)
    .split(';')
    .map((chunk) => chunk.trim())
    .filter(Boolean);
}

async function runSchema() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  const statements = splitSqlStatements(sql);

  try {
    for (const statement of statements) {
      await pool.query(statement);
    }
    console.log('Şema başarıyla oluşturuldu (tablolar ve indeksler).');
  } catch (err) {
    console.error('Şema çalıştırılırken hata:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runSchema();
