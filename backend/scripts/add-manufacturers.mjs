// Import Bangladeshi pharmaceutical manufacturers into MED_MANUFACTURER.
// - trims whitespace, collapses internal spaces
// - dedupes within the list (case-insensitive)
// - normalizes the 2 pre-existing rows to canonical names first
// - inserts only names not already present (normalized match)
// Usage: node scripts/add-manufacturers.mjs [--dry-run]
import oracledb from 'oracledb';
import 'dotenv/config';

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
const dry = process.argv.includes('--dry-run');

const LIST = `ACI Limited
ACME Laboratories Ltd. (The ACME Laboratories Ltd.)
Active Fine Chemicals Ltd.
Ad-din Pharmaceuticals Ltd.
Aexim Pharmaceuticals Ltd.
Al-Madina Pharmaceuticals Ltd.
Albion Laboratories Ltd.
Alco Pharma Ltd.
Ambee Pharmaceuticals PLC
Amico Laboratories Ltd.
Amulet Pharmaceuticals Ltd.
APC Pharma Ltd.
Apex Pharma Ltd.
Apollo Pharmaceutical Laboratories Ltd.
Aristopharma Ltd.
Army Pharma Limited
Aronex Pharmaceuticals Ltd.
Asiatic Laboratories Ltd.
Astra Biopharmaceuticals Ltd.
Baylor Pharma Ltd.
Beacon Pharmaceuticals PLC
Benham Pharmaceuticals Ltd.
Beximco Pharmaceuticals Ltd.
Biopharma Limited
Bristol Pharma Ltd.
Centeon Pharma Ltd.
Central Pharmaceuticals Ltd.
Chemico Laboratories Ltd.
Concord Pharmaceuticals Ltd.
Cosmos Pharma Ltd.
Crest Pharmaceuticals Ltd.
Delta Pharma Ltd.
Desh Pharmaceuticals Ltd.
Doctor's Chemical Works Ltd.
Drug International Ltd.
Edruc Ltd.
Eskayef Pharmaceuticals Ltd. (SK+F)
Essential Drugs Company Limited (EDCL)
Ethical Drug Ltd.
Everest Pharmaceuticals Ltd.
Fisons (Bangladesh) Ltd.
Gaco Pharmaceuticals Ltd.
General Pharmaceuticals Ltd.
Genvio Pharma Ltd.
Global Heavy Chemicals Ltd.
Globe Pharmaceuticals Ltd.
Gonoshasthaya Pharmaceuticals Ltd.
Goodman Pharmaceuticals Ltd.
Greenland Pharmaceuticals Ltd.
Guardian Healthcare Ltd.
Healthcare Pharmaceuticals Ltd.
Hema Pharmaceuticals Ltd.
Hudson Pharmaceuticals Ltd.
IBN SINA Pharmaceutical Industry PLC (The IBN SINA)
Incepta Pharmaceuticals Ltd.
Indo-Bangla Pharmaceuticals Ltd.
Jayson Pharmaceuticals Ltd.
JMI Syringes & Medical Devices Ltd.
Kemiko Pharmaceuticals Ltd.
Kumudini Pharma Ltd.
Labaid Pharma Ltd.
Leon Pharmaceuticals Ltd.
Libra Infusions Ltd.
Marksman Pharmaceutical Ltd.
Medicon Pharmaceuticals Ltd.
Medimet Pharmaceuticals Ltd.
MedRx Life Science Ltd.
Mercury Pharmaceuticals Ltd.
Millat Pharmaceuticals Ltd.
Modern Pharmaceuticals Ltd.
Monicopharma Ltd.
MST Pharma and Healthcare Ltd.
Mystic Pharmaceuticals Ltd.
National Drug Company Ltd.
Navana Pharmaceuticals PLC
Nipa Pharmaceuticals Ltd.
Nipro JMI Pharma
Novartis (Bangladesh) Ltd.
Novo Nordisk Pharma
Novo Healthcare and Pharma Ltd.
Nuvista Pharma Ltd.
One Pharma Ltd.
Opsonin Pharma Ltd.
Orion Infusion Ltd.
Orion Pharma Ltd.
Pacific Pharmaceuticals Ltd.
Peoples Pharma Ltd.
Pharmadesh Laboratories Ltd.
Pharmasia Limited
Pharmik Laboratories Ltd.
Popular Pharmaceuticals Ltd.
Premier Pharmaceuticals Ltd.
Prime Pharmaceuticals Ltd.
Radiant Pharmaceuticals Ltd.
Rangs Pharmaceuticals Ltd.
Renata PLC
Rephco Pharmaceuticals Ltd.
Roche Bangladesh Ltd.
S. N. Pharmaceuticals Ltd.
Salma Pharmaceuticals Ltd.
Sanofi Bangladesh Ltd.
Savant Pharmaceuticals Ltd.
Seema Pharmaceuticals Ltd.
Sharif Pharmaceuticals Ltd.
Silco Pharmaceuticals Ltd.
Silva Pharmaceuticals Ltd.
Somatec Pharmaceuticals Ltd.
Square Pharmaceuticals Ltd.
Sun Pharmaceutical (Bangladesh) Ltd.
Supreme Pharmaceuticals Ltd.
Synovia Pharma PLC (formerly Sanofi)
Team Pharmaceuticals Ltd.
Techno Drugs Ltd.
The White Horse Pharmaceuticals Ltd.
Ultra Pharma Ltd.
UniMed UniHealth Pharmaceuticals Ltd.
United Pharmaceuticals Ltd.
Veritas Pharmaceuticals Ltd.
Virgo Pharmaceuticals Ltd.
Walson Pharmaceuticals Ltd.
Ziska Pharmaceuticals Ltd.`.split('\n');

const norm = s => s.trim().replace(/\s+/g, ' ');
const key = s => norm(s).toLowerCase().replace(/[^a-z0-9]/g, '');

// canonical names for pre-existing rows that are the same company
const RENAME = { 41: 'Beximco Pharmaceuticals Ltd.', 101: 'Square Pharmaceuticals Ltd.' };

// dedupe + sort A-Z (case-insensitive)
const seen = new Set();
const names = [];
for (const raw of LIST) {
  const n = norm(raw);
  const k = key(n);
  if (!k || seen.has(k)) continue;
  seen.add(k);
  names.push(n);
}
names.sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));

const conn = await oracledb.getConnection({
  user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  connectString: process.env.DB_CONNECT_STRING,
});

try {
  const existing = await conn.execute(
    'select manufacturer_id, manufacturer_name from med_manufacturer');
  const byKey = new Map(existing.rows.map(r => [key(r.MANUFACTURER_NAME), r]));

  // rename pre-existing non-canonical rows
  for (const [id, canon] of Object.entries(RENAME)) {
    const row = existing.rows.find(r => r.MANUFACTURER_ID === Number(id));
    if (row && norm(row.MANUFACTURER_NAME) !== canon) {
      console.log(`rename id=${id}: "${row.MANUFACTURER_NAME}" -> "${canon}"`);
      if (!dry) await conn.execute(
        'update med_manufacturer set manufacturer_name=:n where manufacturer_id=:id',
        { n: canon, id: Number(id) });
      byKey.delete(key(row.MANUFACTURER_NAME));
      byKey.set(key(canon), { MANUFACTURER_ID: Number(id) });
    }
  }

  const toInsert = names.filter(n => !byKey.has(key(n)));
  const skipped = names.filter(n => byKey.has(key(n)));

  console.log(`\nlist names (deduped): ${names.length}`);
  console.log(`already present   : ${skipped.length}${skipped.length ? ' -> ' + skipped.join(', ') : ''}`);
  console.log(`to insert         : ${toInsert.length}`);
  if (dry) { console.log('\n[dry-run] no changes written'); }
  else {
    for (const n of toInsert) {
      await conn.execute(
        `insert into med_manufacturer(manufacturer_name,status,created_by)
         values(:n,'A','manufacturer-import')`, { n });
    }
    await conn.commit();
    console.log(`inserted ${toInsert.length} manufacturers`);
  }

  const total = await conn.execute('select count(*) c from med_manufacturer');
  console.log(`total manufacturers now: ${total.rows[0].C}`);
} finally {
  await conn.close();
}
