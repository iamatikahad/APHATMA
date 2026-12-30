// Add essential Category (dosage-form) and Unit records to APHARMA masters.
// - trims + collapses whitespace
// - units "Name (CODE)" -> unit_name='Name', description='CODE'
// - skips case-insensitive exact duplicates; existing rows untouched
// Usage: node scripts/add-categories-units.mjs [--dry-run]
import oracledb from 'oracledb';
import 'dotenv/config';

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
const dry = process.argv.includes('--dry-run');

const CATEGORIES = `Tablet
Capsule
Syrup
Dry Syrup
Suspension
Solution
Drops
Oral Drops
Powder
Sachet
Injection
IV Fluid
Infusion
Ampoule
Vial
Cream
Ointment
Gel
Lotion
Paste
Spray
Shampoo
Medicated Soap
Mouthwash
Gargle
Lozenge
Suppository
Patch
Inhaler
Nebulizer Solution
Eye Drops
Eye Ointment
Ear Drops
Nasal Drops
Nasal Spray
Vaginal Tablet
Vaginal Cream
Sublingual Tablet
Chewable Tablet
Oral Rehydration Solution`.split('\n');

const UNITS = `Piece (PCS)
Tablet (TAB)
Capsule (CAP)
Bottle (BOT)
Vial (VIAL)
Ampoule (AMP)
Strip (STR)
Box (BOX)
Pack (PACK)
Sachet (SAC)
Tube (TUBE)
Jar (JAR)
Suppository (SUPP)
Patch (PATCH)
Roll (ROLL)
Pair (PAIR)
Kit (KIT)`.split('\n');

const norm = s => s.trim().replace(/\s+/g, ' ');
const key = s => norm(s).toLowerCase();

const conn = await oracledb.getConnection({
  user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  connectString: process.env.DB_CONNECT_STRING,
});

try {
  // ---- categories ----
  const catHave = new Set((await conn.execute('select category_name from med_category'))
    .rows.map(r => key(r.CATEGORY_NAME)));
  const catSeen = new Set();
  const cats = [];
  for (const raw of CATEGORIES) {
    const n = norm(raw), k = key(n);
    if (!k || catSeen.has(k) || catHave.has(k)) continue;
    catSeen.add(k); cats.push(n);
  }
  const catSkipped = CATEGORIES.map(norm).filter(n => catHave.has(key(n)) || [...catSeen].includes(key(n)) && cats.indexOf(n) === -1);

  // ---- units ----
  const unitHave = new Set((await conn.execute('select unit_name from med_unit'))
    .rows.map(r => key(r.UNIT_NAME)));
  const unitSeen = new Set();
  const units = [];
  for (const raw of UNITS) {
    const n = norm(raw);
    const m = n.match(/^(.*?)\s*\(([^)]*)\)\s*$/);
    const name = norm(m ? m[1] : n);
    const code = m ? norm(m[2]) : '';
    const k = key(name);
    if (!k || unitSeen.has(k) || unitHave.has(k)) continue;
    unitSeen.add(k); units.push({ name, code });
  }

  console.log(`categories: ${cats.length} to insert`);
  cats.forEach(n => console.log('  +', n));
  console.log(`units: ${units.length} to insert`);
  units.forEach(u => console.log(`  + ${u.name}${u.code ? ' (' + u.code + ')' : ''}`));

  if (!dry) {
    for (const n of cats)
      await conn.execute(`insert into med_category(category_name,status) values(:n,'A')`, { n });
    for (const u of units)
      await conn.execute(`insert into med_unit(unit_name,description) values(:n,:d)`, { n: u.name, d: u.code || null });
    await conn.commit();
    console.log('COMMITTED');
  } else console.log('[dry-run]');

  const tc = (await conn.execute('select count(*) c from med_category')).rows[0].C;
  const tu = (await conn.execute('select count(*) c from med_unit')).rows[0].C;
  console.log(`totals: categories=${tc}, units=${tu}`);
} finally {
  await conn.close();
}
