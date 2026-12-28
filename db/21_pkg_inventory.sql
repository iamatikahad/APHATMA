set define off verify off feedback on
--------------------------------------------------------------------------------
-- PKG_INVENTORY : batch-wise, warehouse-wise stock. FEFO allocation.
--------------------------------------------------------------------------------
create or replace package PKG_INVENTORY is
    type t_alloc is record(
        batch_id   number,
        batch_no   varchar2(100),
        expiry_date date,
        qty        number,
        rate       number      -- batch purchase rate (cost)
    );
    type t_alloc_tab is table of t_alloc index by pls_integer;

    -- Receive stock (used by purchase confirm & opening stock)
    procedure receive_stock(
        p_med_id        in number,
        p_batch_no      in varchar2,
        p_expiry_date   in date,
        p_mfg_date      in date,
        p_purchase_rate in number,
        p_sale_price    in number,
        p_qty           in number,
        p_warehouse_id  in number,
        p_trans_type    in varchar2,   -- PURCHASE, ADJUST_IN, TRANSFER_IN, SALES_RETURN, PURCHASE_RETURN(cancel)
        p_ref_type      in varchar2,
        p_ref_id        in number,
        p_ref_no        in varchar2,
        p_user          in varchar2);

    -- Issue stock using FEFO. Returns allocations. Raises if insufficient.
    function issue_stock(
        p_med_id        in number,
        p_warehouse_id  in number,
        p_qty           in number,
        p_trans_type    in varchar2,   -- SALE, PURCHASE_RETURN, ADJUST_OUT, DAMAGED, EXPIRED, TRANSFER_OUT
        p_ref_type      in varchar2,
        p_ref_id        in number,
        p_ref_no        in varchar2,
        p_user          in varchar2) return t_alloc_tab;

    -- Restore stock to a specific batch (sales return / cancel)
    procedure restore_stock(
        p_batch_id      in number,
        p_warehouse_id  in number,
        p_qty           in number,
        p_trans_type    in varchar2,
        p_ref_type      in varchar2,
        p_ref_id        in number,
        p_ref_no        in varchar2,
        p_rate          in number,
        p_user          in varchar2);

    -- Issue qty from a SPECIFIC batch (purchase returns)
    procedure issue_batch_stock(
        p_batch_id      in number,
        p_warehouse_id  in number,
        p_qty           in number,
        p_trans_type    in varchar2,
        p_ref_type      in varchar2,
        p_ref_id        in number,
        p_ref_no        in varchar2,
        p_user          in varchar2);

    function available_qty(p_med_id in number, p_warehouse_id in number) return number;
    function batch_available(p_batch_id in number, p_warehouse_id in number) return number;
    function fefo_preview(p_med_id in number, p_warehouse_id in number, p_qty in number)
        return t_alloc_tab;

    procedure post_adjustment(p_adj_id in number, p_user in varchar2);
    procedure cancel_adjustment(p_adj_id in number, p_user in varchar2);
end PKG_INVENTORY;
/

create or replace package body PKG_INVENTORY is

    ------------------------------------------------------------------
    procedure receive_stock(
        p_med_id        in number,
        p_batch_no      in varchar2,
        p_expiry_date   in date,
        p_mfg_date      in date,
        p_purchase_rate in number,
        p_sale_price    in number,
        p_qty           in number,
        p_warehouse_id  in number,
        p_trans_type    in varchar2,
        p_ref_type      in varchar2,
        p_ref_id        in number,
        p_ref_no        in varchar2,
        p_user          in varchar2) is
        l_batch_id number;
        l_bal     number;
    begin
        if p_qty is null or p_qty <= 0 then
            raise_application_error(-20100,'Quantity must be > 0');
        end if;

        -- find or create batch (unique per medicine+batch_no)
        begin
            select batch_id into l_batch_id
              from INV_BATCH where med_id=p_med_id and batch_no=p_batch_no;
            update INV_BATCH
               set received_qty   = received_qty + p_qty,
                   purchase_rate  = nvl(p_purchase_rate, purchase_rate),
                   sale_price     = nvl(p_sale_price, sale_price),
                   expiry_date    = least(expiry_date, nvl(p_expiry_date, expiry_date))
             where batch_id = l_batch_id;
        exception when no_data_found then
            insert into INV_BATCH(med_id,batch_no,expiry_date,mfg_date,purchase_rate,sale_price,received_qty,created_by)
            values (p_med_id,p_batch_no,p_expiry_date,p_mfg_date,p_purchase_rate,p_sale_price,p_qty,p_user)
            returning batch_id into l_batch_id;
        end;

        merge into INV_STOCK s
        using (select p_warehouse_id as wh, l_batch_id as bid from dual) d
        on (s.warehouse_id=d.wh and s.batch_id=d.bid)
        when matched then update set qty_on_hand = qty_on_hand + p_qty,
                                     updated_date = systimestamp
        when not matched then insert (warehouse_id,batch_id,qty_on_hand)
                             values (d.wh,d.bid,p_qty);

        select qty_on_hand into l_bal from INV_STOCK
         where warehouse_id=p_warehouse_id and batch_id=l_batch_id;

        insert into INV_LEDGER(trans_date,trans_type,ref_type,ref_id,ref_no,med_id,batch_id,
                               warehouse_id,qty,rate,balance_qty,narration,created_by)
        values (systimestamp,p_trans_type,p_ref_type,p_ref_id,p_ref_no,p_med_id,l_batch_id,
                p_warehouse_id,p_qty,p_purchase_rate,l_bal,
                p_trans_type||' ref '||nvl(p_ref_no,'') ,p_user);
    end receive_stock;

    ------------------------------------------------------------------
    function fefo_preview(p_med_id in number, p_warehouse_id in number, p_qty in number)
        return t_alloc_tab is
        l_res t_alloc_tab;
        l_need number := p_qty;
        l_got  number;
    begin
        for r in (
            select s.batch_id, b.batch_no, b.expiry_date, s.qty_on_hand, b.purchase_rate
              from INV_STOCK s
              join INV_BATCH b on b.batch_id = s.batch_id
             where s.warehouse_id = p_warehouse_id
               and b.med_id = p_med_id
               and s.qty_on_hand > 0
               and b.status = 'A'
               and b.expiry_date >= trunc(sysdate)   -- never sell expired stock
             order by b.expiry_date, b.batch_id
        ) loop
            exit when l_need <= 0;
            l_got := least(l_need, r.qty_on_hand);
            l_res(l_res.count+1) := t_alloc(r.batch_id, r.batch_no, r.expiry_date,
                                            l_got, r.purchase_rate);
            l_need := l_need - l_got;
        end loop;
        return l_res;
    exception when others then
        if sqlcode = -4061 then return l_res; end if;  -- empty collection init
        raise;
    end fefo_preview;

    ------------------------------------------------------------------
    function issue_stock(
        p_med_id        in number,
        p_warehouse_id  in number,
        p_qty           in number,
        p_trans_type    in varchar2,
        p_ref_type      in varchar2,
        p_ref_id        in number,
        p_ref_no        in varchar2,
        p_user          in varchar2) return t_alloc_tab is
        l_alloc t_alloc_tab;
        l_avail number;
        l_bal   number;
    begin
        l_alloc := fefo_preview(p_med_id, p_warehouse_id, p_qty);

        select nvl(sum(a.qty),0) into l_avail from table(l_alloc) a;
        -- sum over pipelined table function result
        if l_avail < p_qty then
            raise_application_error(-20101,
                'Insufficient stock for medicine #'||p_med_id||' in warehouse #'||
                p_warehouse_id||'. Required '||p_qty||', available '||l_avail);
        end if;

        for i in 1..l_alloc.count loop
            update INV_STOCK
               set qty_on_hand = qty_on_hand - l_alloc(i).qty,
                   updated_date = systimestamp
             where warehouse_id = p_warehouse_id
               and batch_id = l_alloc(i).batch_id
               and qty_on_hand >= l_alloc(i).qty;
            if sql%rowcount = 0 then
                raise_application_error(-20102,'Concurrent stock update conflict, please retry');
            end if;

            select qty_on_hand into l_bal from INV_STOCK
             where warehouse_id=p_warehouse_id and batch_id=l_alloc(i).batch_id;

            insert into INV_LEDGER(trans_date,trans_type,ref_type,ref_id,ref_no,med_id,batch_id,
                                   warehouse_id,qty,rate,balance_qty,narration,created_by)
            values (systimestamp,p_trans_type,p_ref_type,p_ref_id,p_ref_no,p_med_id,
                    l_alloc(i).batch_id,p_warehouse_id,-l_alloc(i).qty,l_alloc(i).rate,
                    l_bal,p_trans_type||' ref '||nvl(p_ref_no,''),p_user);
        end loop;

        return l_alloc;
    exception
        when others then
            raise;
    end issue_stock;

    ------------------------------------------------------------------
    procedure restore_stock(
        p_batch_id      in number,
        p_warehouse_id  in number,
        p_qty           in number,
        p_trans_type    in varchar2,
        p_ref_type      in varchar2,
        p_ref_id        in number,
        p_ref_no        in varchar2,
        p_rate          in number,
        p_user          in varchar2) is
        l_bal number;
        l_med number;
    begin
        select med_id into l_med from INV_BATCH where batch_id=p_batch_id;

        merge into INV_STOCK s
        using (select p_warehouse_id as wh, p_batch_id as bid from dual) d
        on (s.warehouse_id=d.wh and s.batch_id=d.bid)
        when matched then update set qty_on_hand = qty_on_hand + p_qty,
                                     updated_date = systimestamp
        when not matched then insert (warehouse_id,batch_id,qty_on_hand)
                             values (d.wh,d.bid,p_qty);

        select qty_on_hand into l_bal from INV_STOCK
         where warehouse_id=p_warehouse_id and batch_id=p_batch_id;

        insert into INV_LEDGER(trans_date,trans_type,ref_type,ref_id,ref_no,med_id,batch_id,
                               warehouse_id,qty,rate,balance_qty,narration,created_by)
        values (systimestamp,p_trans_type,p_ref_type,p_ref_id,p_ref_no,l_med,p_batch_id,
                p_warehouse_id,p_qty,p_rate,l_bal,
                p_trans_type||' ref '||nvl(p_ref_no,''),p_user);
    end restore_stock;

    ------------------------------------------------------------------
    procedure issue_batch_stock(
        p_batch_id      in number,
        p_warehouse_id  in number,
        p_qty           in number,
        p_trans_type    in varchar2,
        p_ref_type      in varchar2,
        p_ref_id        in number,
        p_ref_no        in varchar2,
        p_user          in varchar2) is
        l_bal number;
        l_med number;
        l_rate number;
    begin
        select med_id, purchase_rate into l_med, l_rate from INV_BATCH where batch_id=p_batch_id;
        update INV_STOCK
           set qty_on_hand = qty_on_hand - p_qty, updated_date = systimestamp
         where warehouse_id=p_warehouse_id and batch_id=p_batch_id
           and qty_on_hand >= p_qty;
        if sql%rowcount = 0 then
            raise_application_error(-20103,'Insufficient stock in selected batch');
        end if;
        select qty_on_hand into l_bal from INV_STOCK
         where warehouse_id=p_warehouse_id and batch_id=p_batch_id;
        insert into INV_LEDGER(trans_date,trans_type,ref_type,ref_id,ref_no,med_id,batch_id,
                               warehouse_id,qty,rate,balance_qty,narration,created_by)
        values (systimestamp,p_trans_type,p_ref_type,p_ref_id,p_ref_no,l_med,p_batch_id,
                p_warehouse_id,-p_qty,l_rate,l_bal,
                p_trans_type||' ref '||nvl(p_ref_no,''),p_user);
    end issue_batch_stock;

    function available_qty(p_med_id in number, p_warehouse_id in number) return number is
        l_q number;
    begin
        select nvl(sum(s.qty_on_hand),0) into l_q
          from INV_STOCK s join INV_BATCH b on b.batch_id=s.batch_id
         where s.warehouse_id=p_warehouse_id and b.med_id=p_med_id
           and s.qty_on_hand>0 and b.expiry_date>=trunc(sysdate);
        return l_q;
    end available_qty;

    function batch_available(p_batch_id in number, p_warehouse_id in number) return number is
        l_q number;
    begin
        select nvl(qty_on_hand,0) into l_q from INV_STOCK
         where warehouse_id=p_warehouse_id and batch_id=p_batch_id;
        return l_q;
    exception when no_data_found then return 0; end;

    -- Post a confirmed stock adjustment / transfer header
    procedure post_adjustment(p_adj_id in number, p_user in varchar2) is
        h INV_ADJUST_H%rowtype;
        l_bal number;
    begin
        select * into h from INV_ADJUST_H where adj_id=p_adj_id for update;
        if h.status <> 'DRAFT' then
            raise_application_error(-20110,'Adjustment is not in DRAFT status');
        end if;

        for d in (select * from INV_ADJUST_D where adj_id=p_adj_id) loop
            if h.adj_type = 'TRANSFER' then
                -- out of source warehouse (FEFO), then into destination per batch
                declare
                    l_alloc   t_alloc_tab;
                    l_bn      varchar2(100);
                    l_ex      date;
                begin
                    l_alloc := issue_stock(d.med_id, h.warehouse_id, d.qty, 'TRANSFER_OUT',
                                           'ADJUSTMENT', p_adj_id, h.adj_no, p_user);
                    for i in 1..l_alloc.count loop
                        select batch_no, expiry_date into l_bn, l_ex
                          from INV_BATCH where batch_id = l_alloc(i).batch_id;
                        receive_stock(d.med_id, l_bn, l_ex, null, l_alloc(i).rate, null,
                                      l_alloc(i).qty, h.to_warehouse_id, 'TRANSFER_IN',
                                      'ADJUSTMENT', p_adj_id, h.adj_no, p_user);
                    end loop;
                end;
            elsif h.adj_type = 'ADJUST' then
                declare l_bn varchar2(100); l_ex date; begin
                    select batch_no, expiry_date into l_bn, l_ex
                      from INV_BATCH where batch_id=d.batch_id;
                    receive_stock(d.med_id, l_bn, l_ex, null, d.rate, null, d.qty,
                                  h.warehouse_id, 'ADJUST_IN','ADJUSTMENT',p_adj_id,h.adj_no,p_user);
                end;
            else -- DAMAGED / EXPIRED : remove stock from that batch
                update INV_STOCK set qty_on_hand = qty_on_hand - d.qty,
                       updated_date=systimestamp
                 where warehouse_id=h.warehouse_id and batch_id=d.batch_id
                   and qty_on_hand >= d.qty;
                if sql%rowcount = 0 then
                    raise_application_error(-20111,'Insufficient stock in batch for '||h.adj_type);
                end if;
                select qty_on_hand into l_bal from INV_STOCK
                 where warehouse_id=h.warehouse_id and batch_id=d.batch_id;
                insert into INV_LEDGER(trans_date,trans_type,ref_type,ref_id,ref_no,med_id,
                                       batch_id,warehouse_id,qty,rate,balance_qty,created_by)
                values (systimestamp,h.adj_type,'ADJUSTMENT',p_adj_id,h.adj_no,d.med_id,
                        d.batch_id,h.warehouse_id,-d.qty,d.rate,l_bal,p_user);
            end if;
        end loop;

        update INV_ADJUST_H set status='CONFIRMED' where adj_id=p_adj_id;
        PKG_UTIL.audit('POST','INVENTORY','INV_ADJUST_H',p_adj_id,h.adj_no);
    exception when others then
        raise;
    end post_adjustment;

    procedure cancel_adjustment(p_adj_id in number, p_user in varchar2) is
        h INV_ADJUST_H%rowtype;
    begin
        select * into h from INV_ADJUST_H where adj_id=p_adj_id for update;
        if h.status <> 'CONFIRMED' then
            raise_application_error(-20112,'Only CONFIRMED adjustments can be cancelled');
        end if;
        -- reverse: for each detail reverse direction
        for d in (select * from INV_ADJUST_D where adj_id=p_adj_id) loop
            if h.adj_type = 'TRANSFER' then
                raise_application_error(-20114,'TRANSFER adjustments cannot be auto-cancelled; create a reverse transfer instead');
            elsif h.adj_type = 'ADJUST' then
                -- remove what was added (FEFO not needed; remove from same batch)
                update INV_STOCK set qty_on_hand = qty_on_hand - d.qty,
                       updated_date=systimestamp
                 where warehouse_id=h.warehouse_id and batch_id=d.batch_id
                   and qty_on_hand >= d.qty;
                if sql%rowcount=0 then
                    raise_application_error(-20113,'Cannot cancel: stock already consumed');
                end if;
            else -- DAMAGED/EXPIRED : restore
                merge into INV_STOCK s
                using (select h.warehouse_id wh, d.batch_id bid from dual) x
                on (s.warehouse_id=x.wh and s.batch_id=x.bid)
                when matched then update set qty_on_hand=qty_on_hand+d.qty, updated_date=systimestamp
                when not matched then insert(warehouse_id,batch_id,qty_on_hand) values(x.wh,x.bid,d.qty);
            end if;
        end loop;
        update INV_ADJUST_H set status='CANCELLED' where adj_id=p_adj_id;
        PKG_UTIL.audit('CANCEL','INVENTORY','INV_ADJUST_H',p_adj_id,h.adj_no);
    end cancel_adjustment;

end PKG_INVENTORY;
/
