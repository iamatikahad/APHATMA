// Full logical backup: dumps every user table to JSON under backups/<timestamp>/
// Usage: node scripts/backup-db.mjs
import oracledb from 'oracledb';
import 'dotenv/config';
import fs from 'fs';
import path from 'path';

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.fetchAsString = [oracledb.CLOB];

const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const outDir = path.resolve('../backups', ts);
fs.mkdirSync(outDir, { recursive: true });

const conn = await oracledb.getConnection({
  user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  connectString: process.env.DB_CONNECT_STRING,
});

const tabs = (await conn.execute(
  `select table_name from user_tables where table_name not like 'BIN$%' order by table_name`)).rows.map(r => r.TABLE_NAME);

const manifest = [];
let total = 0;
for (const t of tabs) {
  try {
    const r = await conn.execute(`select * from "${t}"`);
    const rows = r.rows || [];
    // serialize LOBs/objects safely
    const safe = rows.map(row => {
      const o = {};
      for (const k in row) {
        const v = row[k];
        o[k] = (v && typeof v === 'object' && v.constructor && v.constructor.name === 'Buffer') ? `<blob ${v.length} bytes>` : v;
      }
      return o;
    });
    fs.writeFileSync(path.join(outDir, `${t}.json`), JSON.stringify(safe, null, 1));
    manifest.push(`${t}: ${rows.length} rows`);
    total += rows.length;
    console.log(`${t}: ${rows.length}`);
  } catch (e) {
    manifest.push(`${t}: SKIPPED (${e.message.slice(0, 60)})`);
    console.log(`${t}: SKIP ${e.message.slice(0, 60)}`);
  }
}
fs.writeFileSync(path.join(outDir, 'MANIFEST.txt'),
  `A Pharma ERP backup ${ts} — ${tabs.length} tables, ${total} rows\n\n` + manifest.join('\n') + '\n');
await conn.close();
console.log(`\nBackup complete: ${outDir} (${total} rows)`);
