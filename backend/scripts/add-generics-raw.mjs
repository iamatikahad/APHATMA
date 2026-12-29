// Insert generic names EXACTLY as provided (verbatim, no spell correction).
// - trims + collapses internal whitespace only
// - skips case-insensitive exact duplicates (within list and vs DB)
// Usage: node scripts/add-generics-raw.mjs [--dry-run]
import oracledb from 'oracledb';
import 'dotenv/config';

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
const dry = process.argv.includes('--dry-run');

const LIST = `Azitromycin
Cefixime
Ciprofloxacin
Levofloxacin
Cephalexin
Amoxicillin-clavulanic acid
Cefuroxime axeti
Amoxicillin
Flucloxacillin-
Metronidazole
Paracetamol
Etoricoxib
Tiemoniuam Methylulfate
Ketorolac
Aceclofenac
Baclofen
Febuxostat
Diclofenac
Dantrolene sodium
Tolperison Hydrochloride
Naproxen Sodium
Indumethasin
Pregabalin
Ibuprofen
Silmax Hypoallergenic Lotion
Intraconazole
Terbinafine Hydrochloride
Luliconazole
Clotrimazole
Levocetirizine dihydrochloride
Cetirizine Hydrochloride
Dexamethasone Sodium Phosphate
Fexofenadine
Loratadine
Desloratadine
Diphenhydramine hydrochloride
Ambroxol hydrochloride
Ketotifen
Carbocisteine
Ebustin
Mebhydrolin
Rupatadine
Bilastine
Omeprazole
Esomeprazole
Rabeprazole
Pantoprazole
Lunsoprazole
Dexlunsoprazole
Famotidine
Rosuvastatin
Metformin Hydrochloride
Cefuroxime+Cevulanic Acid
Sitagliptin
Repaglinide
Gliclazide
Glimepiride
Glibenclamide
Glipizide
Aspirin
Nitroglycerine
Clopidogrel Aspirin
Propanolal Hydrochloride
Olmesartan Medoxomil
Amlodipine+Olmesartan
Cilnidipine
Clopidogrel Bisolphate
Amlodipine Besilate
Bisoprolol
Metaprolol Tartrate
Losartan Potassium
Montelukast
Bromazepam
Clorezepam
Amitriptyline Hydrochloride
Vilazodone
Prochlorperazine Maleate
Flupenthixol
Flunarizine
Providone
Frusemide
Cirrarizine+Dimenhydrinate
Betahistine
Aciclovir
Domperidone Maleate
Ondasetron
mebeverine
Micronized Norethystyerone
Neomycin Sulphate
Verdenafil
Depoxetine
Carboxymethylcellulose Sodium
Tadalafil
Sildenafil
Clomipramine
Tamsulosin Hydrochloride
Avarafil
Escitalopram
Ondansetron
Tranexamic Acid
Bisacodyl
Lactulose
Sulbutamol
Levosulbutamol
Hydroxyzin Hydrochloride
Doxofylline
Loperamide Hydrochloride
Oxymetazoline Hydrochloride
Chloramphenicol
Ciprofibrate
Ciprofloxacine .03% Hydrochloride
Ceftriaxone
Clotrimazole
Voriconazole
Camphor Menthol
Betamethasone
Econazole Nitrade
Fluocinolone Acetonide
Clobetasol Propionate
Miconazole
Fluticasone Furote
Atenolol
Medroxyprogesterone
Imatinib
Letrozole
Dehydroepiandrosterone
Tizanidin
Prednisolone
Hydrocortisone
Drospirenonet Estradiol
Cotrimoxazole
Amantadine Hydrochloride
Sertaconazole
Mefenamic Acid
Norethisterone Acetate
Gabapentin
Chloramphenicol+Dexomethasone
Triamcinolone Acetonide
Diosmint +Hesperidine
Cod Liver Oil
Chlorpheniramine Maleate
Aloevera Extract
Astaxonthin
Donepazil Hydrochloride
Medroxyprogesterone Acetate
Dexytromethorphan
Silver Sulfadiazine
Ambrisenton
Pheniramine Maleate
Sodium Alginate
Alprhazolam
Diazepam
Prechloprerazine Maleate
Flupenthixol Melitracen
Flunarizine
DNS Dextrose Narmol Saline
DN Dextrose Sodium Chloride
Dextromethorphat+Menthol
Mirogabalin
Tizanidin Hydochloride
Nitrofuratoin
Tamsulosin
Spinosad Topical
Benzyl Benzoate
Ivermectin
Carbonyl Iron
Sodium Picosulfate
Cholocalciferol
Salmeterol+Fluticasone
Levithyroxine Sodium
Deflazacort
Glycerol
Coenzyme Q10 Or Ubidecarenone
Paroxetine Hydrochloride
Andofer
Quetiapine
Sucralfate
Sulfasalazine
Econazole Nitrade
Brahmi Rasayon
Megestrol Acetate
Diphenhydramine+ L-Menthol
Hyoscine Hydrochloride
Paracetamol Ibuprofen
Tolfenamic Acid
Rupinirole
Insuline
Entacavir
Gentamicin
Simethicone
Rifampicin
Zopiclone
Dequalinium Chloride Vaginal Prep
Cefadroxil
Metronidazole, Neomycin Sulphate, Nystatin, and Polymyxin B Sulphate
Frusemide (Furoseide)
Butamirate Citrate
Ranolazine
Lutein+Zeaxanthin
Loteprednol Etabonate+Tobramycin
Tiotropium
Flupentixol and Melitracen
Levothyroxine Sodium
Nystatin
Nitazoxanide
Acyclovir
Bromelain and Trypsin
Dexamethasone
Piracetam
Nitrofurantoin
Sulindac
Cinnarizine and Dimenhydrinate
Cinnarizine
Tinntus
Micacin Sulfate USP
Olopatadine HCI
Tenokovir Alofenamide
Ivermectin
Ambrisenton
Tramdol
Adefovir Dipivoxil
Amlexanox
Aripiprazole
Ceftazidime Avibactam
Fluticasone Furote
Betrixaban
Dextromethorphan
Cabergoline
Prucalopride
Ceftaroline Fosamil
Coticoline Sodium
Cerbimazole
Entecavir
Cilostazol`.split('\n');

// NOTE: the line "The body is week, there is no strength , the lowest pesar."
// was deliberately EXCLUDED — it is OCR noise, not a medicine name.

const norm = s => s.trim().replace(/\s+/g, ' ');
// "exact case-insensitive duplicate" = same text ignoring case/space runs only;
// punctuation and wording differences are NOT duplicates (verbatim import)
const key = s => norm(s).toLowerCase();

const seen = new Set();
const names = [];
for (const raw of LIST) {
  const n = norm(raw);
  const k = key(n);
  if (!k || seen.has(k)) continue;
  seen.add(k);
  names.push(n);
}

const conn = await oracledb.getConnection({
  user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  connectString: process.env.DB_CONNECT_STRING,
});

try {
  const existing = await conn.execute('select generic_name from med_generic');
  const have = new Set(existing.rows.map(r => key(r.GENERIC_NAME)));
  const toInsert = names.filter(n => !have.has(key(n)));
  const skipped = names.filter(n => have.has(key(n)));

  console.log(`raw lines        : ${LIST.length}`);
  console.log(`unique after dedupe: ${names.length}`);
  console.log(`already in DB    : ${skipped.length}`);
  console.log(`to insert        : ${toInsert.length}`);
  if (dry) {
    console.log('\n[dry-run] first 15 to insert:');
    toInsert.slice(0, 15).forEach(n => console.log('  +', n));
  } else {
    for (const n of toInsert) {
      await conn.execute(`insert into med_generic(generic_name,status) values(:n,'A')`, { n });
    }
    await conn.commit();
    console.log(`inserted ${toInsert.length} generics`);
  }
  const total = await conn.execute('select count(*) c from med_generic');
  console.log(`total generics now: ${total.rows[0].C}`);
} finally {
  await conn.close();
}
