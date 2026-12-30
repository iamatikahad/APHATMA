const base='http://localhost:3000';
const j=(r)=>r.json();
(async()=>{
  const tok=(await (await fetch(base+'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'admin',password:'admin123'})})).json()).token;
  const H={Authorization:'Bearer '+tok,'Content-Type':'application/json'};
  const whs=await (await fetch(base+'/api/warehouses',{headers:H})).json();
  const wh=(whs.rows||whs)[0]; const wid=wh.warehouse_id;
  const meds=await (await fetch(base+'/api/medicines',{headers:H})).json();
  const med=(meds.rows||meds)[0]; const mid=med.med_id;
  const sup=await (await fetch(base+'/api/suppliers',{method:'POST',headers:H,body:JSON.stringify({supplier_name:'Test Pay Supplier',phone:'01700000001',status:'A'})})).json();
  const sid=sup.supplier_id||sup.id;
  console.log('wh',wid,'med',mid,'sup',sid);
  async function mkpay(pay){
    const c=await (await fetch(base+'/api/purchases',{method:'POST',headers:H,body:JSON.stringify({supplier_id:sid,warehouse_id:wid,items:[{med_id:mid,qty:1,rate:1000,batch_no:'TST'+Date.now()+Math.floor(Math.random()*999),expiry_date:'2027-12-31'}]})})).json();
    const pid=c.pur_id;
    const g=await (await fetch(base+'/api/purchases/'+pid,{headers:H})).json();
    const net=g.header.net_amount;
    await fetch(base+'/api/purchases/'+pid+'/confirm',{method:'POST',headers:H,body:JSON.stringify({payments:pay})});
    const g2=await (await fetch(base+'/api/purchases/'+pid,{headers:H})).json();
    console.log('net='+net,'pay='+JSON.stringify(pay),'-> paid='+g2.header.paid_amount,'due='+g2.header.due_amount,'status='+g2.header.status,'payments='+(g2.payments||[]).length);
  }
  await mkpay([]);
  await mkpay([{method:'CASH',amount:400}]);
  await mkpay([{method:'CASH',amount:1000}]);
  // supplier statement check
  const st=await (await fetch(base+'/api/parties/supplier/'+sid+'/statement',{headers:H})).json();
  console.log('supplier statement:',JSON.stringify(st).slice(0,300));
  // customer create test (was the bug)
  const cust=await (await fetch(base+'/api/customers',{method:'POST',headers:H,body:JSON.stringify({customer_name:'Bugfix Test Customer',phone:'01811111111',status:'A'})})).json();
  console.log('customer create:',JSON.stringify(cust));
  const cl=await (await fetch(base+'/api/customers',{headers:H})).json();
  const found=(cl.rows||cl).find(r=>r.customer_name==='Bugfix Test Customer');
  console.log('customer in list:',found?found.customer_id+' '+found.customer_code:'NOT FOUND');
})().catch(e=>console.log('ERR',e));
