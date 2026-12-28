import React, { useEffect, useState } from 'react';
import { BASE, getToken } from '../lib/api';

// 80mm thermal pharmacy sales receipt — Bangladeshi pharmacy style.
// Rendered inside #receipt-print; only this element is visible when printing.

function useLogo() {
  const [url, setUrl] = useState('');
  useEffect(() => {
    let obj = '';
    fetch(`${BASE}/api/company/logo`, { headers: { Authorization: `Bearer ${getToken()}` } })
      .then(r => (r.ok ? r.blob() : Promise.reject()))
      .then(b => { obj = URL.createObjectURL(b); setUrl(obj); })
      .catch(() => {});
    return () => { if (obj) URL.revokeObjectURL(obj); };
  }, []);
  return url;
}

const fmtTaka = (n: any) => '৳' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dOnly = (d: any) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
const tOnly = (d: any) => d ? new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true }) : '';

function Row({ label, value, bold, boxed }: any) {
  return (
    <div className={`rc-row ${boxed ? 'rc-boxed' : ''} ${bold ? 'rc-bold' : ''}`}>
      <span>{label}</span><span className="rc-val">{value}</span>
    </div>
  );
}

export default function Receipt({ header: h, lines = [], payments = [] }: any) {
  const logo = useLogo();
  const co = h?.company_name || 'A Pharma ERP';
  const items = lines || [];
  const pays = payments || [];
  const totalMrp = items.reduce((s: number, l: any) => s + Number(l.qty || 0) * Number(l.rate || 0), 0);
  const discount = Number(h?.discount_amt || 0);
  const net = Number(h?.net_amount ?? totalMrp - discount);

  return (
    <div id="receipt-print" className="receipt">
      {/* ---------- header ---------- */}
      <div className="rc-head">
        {logo && <img src={logo} alt="logo" className="rc-logo" />}
        <div className="rc-co">{co}</div>
        {h?.company_address && <div className="rc-line">{h.company_address}</div>}
        {h?.company_phone && <div className="rc-line">Ph: {h.company_phone}</div>}
      </div>
      <div className="rc-title">SALES RECEIPT</div>
      <div className="rc-rule" />

      {/* ---------- invoice info ---------- */}
      <div className="rc-info">
        <div className="rc-info-l">
          <div className="rc-invno">Invoice: <b>{h?.inv_no}</b></div>
          <div className="rc-kv"><span>Date:</span><span>{dOnly(h?.sale_date)}</span></div>
          <div className="rc-kv"><span>Time:</span><span>{tOnly(h?.sale_date)}</span></div>
        </div>
        <div className="rc-info-r">
          <div className="rc-kv"><span>Customer:</span><span>{h?.customer_name || 'Walk-in'}</span></div>
          {h?.cust_phone && <div className="rc-kv"><span>Phone:</span><span>{h.cust_phone}</span></div>}
          <div className="rc-kv"><span>Served By:</span><span>{h?.cashier_name || h?.cashier_id || '-'}</span></div>
        </div>
      </div>
      <div className="rc-rule" />

      {/* ---------- items ---------- */}
      <table className="rc-items">
        <thead>
          <tr><th className="rc-c">SL</th><th className="rc-l">Item</th><th className="rc-r">MRP</th><th className="rc-c">Qty</th><th className="rc-r">Total</th></tr>
        </thead>
        <tbody>
          {items.map((l: any, i: number) => (
            <tr key={l.sal_dtl_id || i} className="rc-item">
              <td className="rc-c">{i + 1}</td>
              <td className="rc-l">
                <div className="rc-med">{l.med_name}</div>
                {l.med_code && <div className="rc-code">{l.med_code}</div>}
              </td>
              <td className="rc-r">{fmtTaka(l.rate)}</td>
              <td className="rc-c">{l.qty}</td>
              <td className="rc-r rc-amt">{fmtTaka(l.amount ?? Number(l.qty) * Number(l.rate))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="rc-rule-dots" />

      {/* ---------- totals ---------- */}
      <div className="rc-totals">
        <Row label="Total MRP" value={fmtTaka(totalMrp)} />
        <Row label="Discount" value={fmtTaka(discount)} />
        <Row label="Net Amount (After Discount)" value={fmtTaka(net)} bold boxed />
        {pays.map((p: any, i: number) => (
          <div key={i} className="rc-kv rc-pay"><span>{p.method || p.payment_method}</span><span>{fmtTaka(p.amount)}</span></div>
        ))}
        <Row label="Paid" value={fmtTaka(h?.paid_amount)} />
        {Number(h?.change_amount) > 0 && <Row label="Change" value={fmtTaka(h.change_amount)} />}
        {Number(h?.due_amount) > 0 && <Row label="Due" value={fmtTaka(h.due_amount)} bold />}
      </div>
      <div className="rc-rule" />

      {/* ---------- Bengali terms ---------- */}
      <div className="rc-terms">
        <div className="rc-terms-h">ঔষধ বিক্রয়ের গুরুত্বপূর্ণ শর্তাবলী:</div>
        <p>১। ফার্মেসী ত্যাগের পূর্বে ঔষধের নাম, পরিমাণ, সংখ্যা এবং ঔষধের মেয়াদোত্তীর্ণের তারিখ চেক করে নিন। ফার্মেসী ত্যাগের পর কোনো অভিযোগ গ্রহণযোগ্য নয়।</p>
        <p>২। ঔষধ সেবনের পূর্বে ঔষধের নাম, পাওয়ার এবং মেয়াদোত্তীর্ণের তারিখ দেখে সেবন করুন।</p>
        <p>৩। ইনভয়েস প্রদর্শন করে ৭ দিনের মধ্যে ঔষধ বদলে নেওয়া যাবে, প্রযোজ্য শর্ত অনুযায়ী।</p>
        <p>৪। এন্টিবায়োটিক, কাটা-ছেঁড়া, বিকৃত ও খোলা ঔষধ ফেরত নেওয়া হবে না।</p>
      </div>
      <div className="rc-rule" />

      {/* ---------- footer ---------- */}
      <div className="rc-foot">
        <div>Thank You for Shopping with {co}</div>
        <div className="rc-foot2">Software by Kignature LLC</div>
      </div>
    </div>
  );
}
