import { mountCrud } from '../crud.js';
import { q } from '../db.js';

export function mountMasters2(app){
  mountCrud(app,'/api/generics','med_generic',{pk:'GENERIC_ID',pkName:'generic_id',
    cols:['generic_id','generic_name','description','status'],order:'generic_name',searchCols:['generic_name','description'],
    uniqueCols:[{col:'generic_name',label:'generic name'}],softStatus:{col:'status',val:'I'},
    // keep the free-text generic_name on linked medicines in sync after a rename
    afterUpdate: async (id)=>{ await q(`update med_mst set generic_name=(select generic_name from med_generic where generic_id=:id) where generic_id=:id`,{id}); }});
  mountCrud(app,'/api/payment-methods','fin_payment_method',{pk:'METHOD_ID',pkName:'method_id',
    cols:['method_id','method_code','method_name','gl_sub_type','is_active','sort_order'],order:'sort_order,method_name',searchCols:['method_code','method_name'],
    uniqueCols:[{col:'method_code',label:'method code'},{col:'method_name',label:'method name'}],softStatus:{col:'is_active',val:'N'}});
  mountCrud(app,'/api/reasons','org_reason',{pk:'REASON_ID',pkName:'reason_id',
    cols:['reason_id','reason_type','reason_name','status'],order:'reason_type,reason_name',searchCols:['reason_name'],where:`and (:rtype is null or reason_type=:rtype)`,
    uniqueCols:[{col:'reason_name',label:'reason name'}],softStatus:{col:'status',val:'I'}});
}
