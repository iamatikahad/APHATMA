import React, { useEffect, useState } from 'react';
import { BASE, getToken } from '../lib/api';

// Thermal pharmacy sales receipt — paper size & visibility driven by
// ORG_INVOICE_SETTING (Admin -> Invoice Settings). Rendered inside
// #receipt-print; only this element is visible when printing.

const DEFAULTS: any = {
  show_logo: 'Y', show_customer: 'Y', show_customer_phone: 'Y', show_branch: 'N',
  show_tax: 'N', show_discount: 'Y', show_payment_method: 'Y', show_paid: 'Y',
  show_change: 'Y', show_due: 'Y', paper_size: '80mm', font_size: 'normal',
  print_margin: '1.5mm', terms_text: null,
};

let settingsCache: any = null;
let settingsPromise: Promise<any> | null = null;

function fetchSettings() {
  if (settingsCache) return Promise.resolve(settingsCache);
  if (!settingsPromise) {
    settingsPromise = fetch(`${BASE}/api/invoice-settings`, { headers: { Authorization: `Bearer ${getToken()}` } })
      .then(r => (r.ok ? r.json() : {}))
      .then((j: any) => { settingsCache = { ...DEFAULTS, ...(j.row || {}) }; return settingsCache; })
      .catch(() => DEFAULTS)
      .finally(() => { settingsPromise = null; });
  }
  return settingsPromise;
}

// called after admin saves settings so open receipts pick them up
export function refreshReceiptSettings() { settingsCache = null; }

function useLogo(show: boolean) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!show) { setUrl(''); return; }
    let obj = '';
    fetch(`${BASE}/api/company/logo`, { headers: { Authorization: `Bearer ${getToken()}` } })
      .then(r => (r.ok ? r.blob() : Promise.reject()))
      .then(b => { obj = URL.createObjectURL(b); setUrl(obj); })
      .catch(() => {});
    return () => { if (obj) URL.revokeObjectURL(obj); };
  }, [show]);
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

const DEFAULT_TERMS = [
  'ফার্মেসী ত্যাগের পূর্বে ঔষধের নাম, পরিমাণ, সংখ্যা এবং ঔষধের মেয়াদোত্তীর্ণের তারিখ চেক করে নিন। ফার্মেসী ত্যাগের পর কোনো অভিযোগ গ্রহণযোগ্য নয়।',
  'ঔষধ সেবনের পূর্বে ঔষধের নাম, পাওয়ার এবং মেয়াদোত্তীর্ণের তারিখ দেখে সেবন করুন।',
  'ইনভয়েস প্রদর্শন করে ৭ দিনের মধ্যে ঔষধ বদলে নেওয়া যাবে, প্রযোজ্য শর্ত অনুযায়ী।',
  'এন্টিবায়োটিক, কাটা-ছেঁড়া, বিকৃত ও খোলা ঔষধ ফেরত নেওয়া হবে না।',
];

export default function Receipt({ header: h, lines = [], payments = [], settings: settingsProp }: any) {
  const [settings, setSettings] = useState<any>(settingsProp || DEFAULTS);
  useEffect(() => {
    if (settingsProp) { setSettings({ ...DEFAULTS, ...settingsProp }); return; }
    let live = true;
    fetchSettings().then(s => { if (live) setSettings(s); });
    return () => { live = false; };
  }, [settingsProp]);

  const s = settings || DEFAULTS;
  const show = (k: string) => s[k] !== 'N';
  const paper = s.paper_size === '58mm' ? 'paper-58' : s.paper_size === 'A4' ? 'paper-a4' : 'paper-80';
  const fsize = s.font_size === 'small' ? 'fs-small' : s.font_size === 'large' ? 'fs-large' : '';
  const logo = useLogo(show('show_logo'));
  const co = h?.company_name || 'A Pharma ERP';
  const items = lines || [];
  const pays = payments || [];
  const totalMrp = items.reduce((s2: number, l: any) => s2 + Number(l.qty || 0) * Number(l.rate || 0), 0);
  const discount = Number(h?.discount_amt || 0);
  const net = Number(h?.net_amount ?? totalMrp - discount);
  const terms = s.terms_text ? String(s.terms_text).split(/\r?\n/).filter((t: string) => t.trim()) : DEFAULT_TERMS;

  return (
    <div id="receipt-print" className={`receipt ${paper} ${fsize}`} style={s.print_margin && s.print_margin !== '1.5mm' ? { padding: s.print_margin } : undefined}>
      {/* ---------- header ---------- */}
      <div className="rc-head">
        {logo && show('show_logo') && <img src={logo} alt="logo" className="rc-logo" />}
        <div className="rc-co">{co}</div>
        {h?.company_address && <div className="rc-line">{h.company_address}</div>}
        {h?.company_phone && <div className="rc-line">Ph: {h.company_phone}</div>}
        {h?.company_email && <div className="rc-line">{h.company_email}</div>}
        {h?.company_website && <div className="rc-line">{h.company_website}</div>}
        {show('show_tax') && h?.company_tax_id && <div className="rc-line">Tax ID: {h.company_tax_id}</div>}
      </div>
      <div className="rc-title">SALES RECEIPT</div>
      <div className="rc-rule" />

      {/* ---------- invoice info ---------- */}
      <div className="rc-info">
        <div className="rc-info-l">
          <div className="rc-invno">Invoice: <b>{h?.inv_no}</b></div>
          <div className="rc-kv"><span>Date:</span><span>{dOnly(h?.sale_date)}</span></div>
          <div className="rc-kv"><span>Time:</span><span>{tOnly(h?.sale_date)}</span></div>
          {show('show_branch') && h?.branch_name && <div className="rc-kv"><span>Branch:</span><span>{h.branch_name}</span></div>}
        </div>
        {show('show_customer') && (
          <div className="rc-info-r">
            <div className="rc-kv"><span>Customer:</span><span>{h?.customer_name || 'Walk-in'}</span></div>
            {show('show_customer_phone') && h?.cust_phone && <div className="rc-kv"><span>Phone:</span><span>{h.cust_phone}</span></div>}
          </div>
        )}
      </div>
      <div className="rc-kv rc-kv-solo"><span>Served By:</span><span>{h?.cashier_name || h?.cashier_id || '-'}</span></div>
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
        {show('show_discount') && <Row label="Discount" value={fmtTaka(discount)} />}
        <Row label="Net Amount (After Discount)" value={fmtTaka(net)} bold boxed />
        {show('show_payment_method') && pays.map((p: any, i: number) => (
          <div key={i} className="rc-kv rc-pay"><span>{p.method || p.payment_method}</span><span>{fmtTaka(p.amount)}</span></div>
        ))}
        {show('show_paid') && <Row label="Paid" value={fmtTaka(h?.paid_amount)} />}
        {show('show_change') && Number(h?.change_amount) > 0 && <Row label="Change" value={fmtTaka(h.change_amount)} />}
        {show('show_due') && Number(h?.due_amount) > 0 && <Row label="Due" value={fmtTaka(h.due_amount)} bold />}
      </div>
      <div className="rc-rule" />

      {/* ---------- terms ---------- */}
      <div className="rc-terms">
        <div className="rc-terms-h">ঔষধ বিক্রয়ের গুরুত্বপূর্ণ শর্তাবলী:</div>
        {terms.map((t: string, i: number) => <p key={i}>{/^[০-৯০-৯]/.test(t.trim()) ? t : `${'১২৩৪৫৬৭৮৯'.charAt(i) || i + 1}। ${t}`}</p>)}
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
