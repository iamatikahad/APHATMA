const base='http://localhost:3000';
(async()=>{
  const tok=(await (await fetch(base+'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'admin',password:'admin123'})})).json()).token;
  const H={Authorization:'Bearer '+tok,'Content-Type':'application/json'};
  const j=async(u,o)=>{const r=await fetch(base+u,o?{method:o.method||'POST',headers:H,body:o.body?JSON.stringify(o.body):undefined}:{headers:H});return r.json();};

  // find medicines with manufacturer_id set (direct DB query — API doesn't expose the id)
  const oracledb=(await import('oracledb')).default;
  const { pool }=await import('../src/db.js');
  const conn=await pool.getConnection();
  const mr=await conn.execute(`select med_id, med_name, manufacturer_id from med_mst where manufacturer_id is not null and status='A' and rownum<=10`,[],{outFormat:oracledb.OUT_FORMAT_OBJECT});
  await conn.close();
  const withMfr=mr.rows.map(r=>({med_id:r.MED_ID,med_name:r.MED_NAME,manufacturer_id:r.MANUFACTURER_ID}));
  console.log('meds with mfr:',withMfr.length);
  const m1=withMfr[0], m2=withMfr.find(m=>m.manufacturer_id!==m1.manufacturer_id)||withMfr[0];
  const mid1=m1.med_id, mid2=m2.med_id;
  console.log('m1',mid1,m1.med_name,'mfr',m1.manufacturer_id);
  console.log('m2',mid2,m2.med_name,'mfr',m2.manufacturer_id);

  const whs=await j('/api/warehouses'); const wid=(whs.rows||whs)[0].warehouse_id;
  // ensure supplier exists (reuse 122)
  const sid=122;

  async function buy(items,pay){
    const c=await j('/api/purchases',{body:{supplier_id:sid,warehouse_id:wid,items}});
    const pid=c.pur_id;
    await j('/api/purchases/'+pid+'/confirm',{body:{payments:pay}});
    const g=await j('/api/purchases/'+pid);
    return {pid,net:g.header.net_amount,paid:g.header.paid_amount,due:g.header.due_amount};
  }
  const bn='ML'+Date.now();
  // Purchase A: single item mfr1, UNPAID
  const A=await buy([{med_id:mid1,qty:2,rate:500,batch_no:bn+'A',expiry_date:'2027-06-01'}],[]);
  // Purchase B: single item mfr1, PARTIAL 600 of ~1000
  const B=await buy([{med_id:mid1,qty:2,rate:500,batch_no:bn+'B',expiry_date:'2027-06-01'}],[{method:'CASH',amount:600}]);
  // Purchase C: single item mfr2, FULL PAID
  const C=await buy([{med_id:mid2,qty:1,rate:800,batch_no:bn+'C',expiry_date:'2027-06-01'}],[{method:'CASH',amount:800}]);
  console.log('A(unpaid):',JSON.stringify(A));
  console.log('B(partial):',JSON.stringify(B));
  console.log('C(full):',JSON.stringify(C));

  // ledger summary
  let led=await j('/api/manu-ledger');
  console.log('\n== LEDGER SUMMARY ==');
  led.rows.forEach(r=>console.log(r.manufacturer_name,'| purch',r.total_purchased,'| paid',r.total_paid,'| due',r.current_due));
  console.log('GRAND TOTAL DUE:',led.total_due);

  // record direct manufacturer payment against mfr1 (say 300)
  const mfr1id=m1.manufacturer_id||m1.MANUFACTURER_ID;
  const pay=await j('/api/manu-ledger/payments',{body:{manufacturer_id:mfr1id,amount:300,payment_method:'CASH',narration:'Test mfr payment'}});
  console.log('\nmfr payment:',JSON.stringify(pay));
  led=await j('/api/manu-ledger');
  led.rows.forEach(r=>console.log(r.manufacturer_name,'| purch',r.total_purchased,'| paid',r.total_paid,'| due',r.current_due));
  console.log('GRAND TOTAL DUE:',led.total_due);

  // history for mfr1
  const hist=await j('/api/manu-ledger/'+mfr1id);
  console.log('\n== MFR1 HISTORY ==');
  hist.rows.forEach(r=>console.log(r.TXN_DATE&&r.TXN_DATE.toString().slice(0,10),r.TXN_TYPE,r.PUR_NO||r.REF_TYPE,'amt',r.AMOUNT,'paid',r.PAID_AMOUNT,'due',r.DUE_AMOUNT,r.NARRATION));
})().catch(e=>console.log('ERR',e));
