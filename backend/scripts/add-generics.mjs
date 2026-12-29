// Import generic names into MED_GENERIC.
// List below is the OCR raw list AFTER manual cleanup:
//   - typos corrected (Azitromycin->Azithromycin, Intraconazole->Itraconazole,
//     Lunsoprazole->Lansoprazole, Dexlunsoprazole->Dexlansoprazole,
//     Verdenafil->Vardenafil, Depoxetine->Dapoxetine, Tramdol->Tramadol, ...)
//   - duplicates merged (Acyclovir/Aciclovir, Frusemide variants,
//     Flupentixol+Melitracen variants, Cinnarizine+Dimenhydrinate variants,
//     Tamsulosin/Tamsulosin HCl, Tizanidine variants, Medroxyprogesterone,
//     Ondansetron, Entecavir, Nitrofurantoin, Dextromethorphan, ...)
//   - combos normalized to "A + B" separator
//   - trims + dedupes (case-insensitive) + skips names already in DB
// Usage: node scripts/add-generics.mjs [--dry-run]
import oracledb from 'oracledb';
import 'dotenv/config';

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
const dry = process.argv.includes('--dry-run');

const LIST = `Aciclovir
Aceclofenac
Adefovir Dipivoxil
Aloe Vera Extract
Amlodipine + Olmesartan
Amlodipine Besylate
Ambrisentan
Amoxicillin
Amoxicillin + Clavulanic Acid
Amantadine
Amlexanox
Amitriptyline Hydrochloride
Andofer
Aripiprazole
Aspirin
Astaxanthin
Atenolol
Avanafil
Azithromycin
Baclofen
Benzyl Benzoate
Betahistine
Betamethasone
Betrixaban
Bisacodyl
Bisoprolol
Brahmi Rasayan
Bromazepam
Bromelain + Trypsin
Butamirate
Cabergoline
Camphor + Menthol
Carbimazole
Carbocisteine
Carbonyl Iron
Carboxymethylcellulose Sodium
Cefadroxil
Cefixime
Ceftaroline
Ceftazidime + Avibactam
Ceftriaxone
Cefuroxime + Clavulanic Acid
Cefuroxime Axetil
Cetirizine Hydrochloride
Chloramphenicol
Chloramphenicol + Dexamethasone
Chlorpheniramine
Cholecalciferol
Cinnarizine
Cinnarizine + Dimenhydrinate
Ciprofibrate
Ciprofloxacin
Ciprofloxacin Hydrochloride
Clobetasol Propionate
Clomipramine
Clonazepam
Clopidogrel + Aspirin
Clopidogrel Bisulfate
Clotrimazole
Co-trimoxazole
Cod Liver Oil
Coenzyme Q10
Dequalinium Chloride
Desloratadine
Dexamethasone
Dexamethasone Sodium Phosphate
Dexlansoprazole
Dextromethorphan
Dextromethorphan + Menthol
Dextrose Normal Saline
Diazepam
Diclofenac
Diosmin + Hesperidin
Diphenhydramine + Menthol
Diphenhydramine Hydrochloride
Domperidone
Donepezil
Doxofylline
Drospirenone + Estradiol
Dydrogesterone
Ebustin
Econazole Nitrate
Entecavir
Escitalopram
Esomeprazole
Etoricoxib
Famotidine
Febuxostat
Fexofenadine
Flucloxacillin
Flunarizine
Flupentixol + Melitracen
Fluticasone Furoate
Frusemide
Gentamicin
Gliclazide
Glibenclamide
Glimepiride
Glipizide
Glycerol
Hydrocortisone
Hydroxyzine Hydrochloride
Hyoscine
Ibuprofen
Imatinib
Indomethacin
Insulin
Itraconazole
Ivermectin
Ketorolac
Ketotifen
Lansoprazole
Lactulose
Letrozole
Levocetirizine Dihydrochloride
Levofloxacin
Levosalbutamol
Levothyroxine
Loratadine
Loperamide
Loteprednol Etabonate + Tobramycin
Luliconazole
Mebeverine
Mebhydroline
Medroxyprogesterone Acetate
Mefenamic Acid
Megestrol Acetate
Metformin Hydrochloride
Metoprolol Tartrate
Metronidazole
Metronidazole + Neomycin Sulfate + Nystatin + Polymyxin B Sulfate
Micacin Sulfate
Miconazole
Mirogabalin
Montelukast
Naproxen Sodium
Neomycin Sulfate
Nitroglycerin
Nitazoxanide
Nitrofurantoin
Norethisterone
Norethisterone Acetate
Nystatin
Olopatadine
Olmesartan Medoxomil
Omeprazole
Ondansetron
Oxymetazoline
Pantoprazole
Paracetamol + Ibuprofen
Paroxetine
Pheniramine
Piracetam
Polymyxin B Sulfate
Prucalopride
Povidone
Quetiapine
Rabeprazole
Ranolazine
Repaglinide
Rifampicin
Ropinirole
Rosuvastatin
Salbutamol
Salmeterol + Fluticasone
Sildenafil
Silver Sulfadiazine
Simethicone
Sitagliptin
Sodium Alginate
Sodium Picosulfate
Spinosad
Sucralfate
Sulfasalazine
Sulindac
Tamsulosin
Tadalafil
Terbinafine Hydrochloride
Tiemonium Methylsulfate
Tiotropium
Tinnitus
Tizanidine
Tolfenamic Acid
Tranexamic Acid
Tramadol
Triamcinolone Acetonide
Vardenafil
Vilazodone
Zopiclone
Alprazolam
Ambroxol Hydrochloride
Bilastine
Carbimazole
Cephalexin
Cilnidipine
Cilostazol
Citicoline Sodium
Dantrolene Sodium
Dapoxetine
Deflazacort
Dehydroepiandrosterone
Flupentixol
Fluocinolone Acetonide
Gabapentin
Lutein + Zeaxanthin
Losartan Potassium
Pregabalin
Prednisolone
Rupatadine
Sertaconazole
Silmax Hypoallergenic Lotion
Tenofovir Alafenamide
Voriconazole`.split('\n');

const norm = s => s.trim().replace(/\s+/g, ' ');
const key = s => norm(s).toLowerCase().replace(/[^a-z0-9]/g, '');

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
if (names.some(n => n.length > 150))
  console.log('WARNING: names over 150 chars:', names.filter(n => n.length > 150));

const conn = await oracledb.getConnection({
  user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  connectString: process.env.DB_CONNECT_STRING,
});

try {
  const existing = await conn.execute('select generic_name from med_generic');
  const have = new Set(existing.rows.map(r => key(r.GENERIC_NAME)));
  const toInsert = names.filter(n => !have.has(key(n)));
  const skipped = names.filter(n => have.has(key(n)));

  console.log(`cleaned list : ${names.length} unique names`);
  console.log(`already in DB : ${skipped.length}${skipped.length ? ' -> ' + skipped.join(', ') : ''}`);
  console.log(`to insert     : ${toInsert.length}`);
  if (dry) { console.log('\n[dry-run] no changes written'); }
  else {
    for (const n of toInsert) {
      await conn.execute(
        `insert into med_generic(generic_name,status) values(:n,'A')`, { n });
    }
    await conn.commit();
    console.log(`inserted ${toInsert.length} generics`);
  }
  const total = await conn.execute('select count(*) c from med_generic');
  console.log(`total generics now: ${total.rows[0].C}`);
} finally {
  await conn.close();
}
