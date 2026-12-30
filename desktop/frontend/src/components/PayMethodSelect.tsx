import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { get } from '../lib/api';
import { Select } from './ui';

const FALLBACK = [
  { method_code: 'CASH', method_name: 'Cash' },
  { method_code: 'CARD', method_name: 'Card' },
  { method_code: 'MOBILE', method_name: 'Mobile Banking' },
  { method_code: 'BANK', method_name: 'Bank Transfer' },
];

// Payment method dropdown fed by FIN_PAYMENT_METHOD master data.
// Falls back to the standard methods only if the API is unreachable —
// an empty (fully deactivated) master yields no options, not fallback ones.
export default function PayMethodSelect({ value, onChange, className, includeCredit = false }: any) {
  const { data, isError } = useQuery({
    queryKey: ['/api/payment-methods', 'all'],
    queryFn: () => get('/api/payment-methods?limit=1000'),
    staleTime: 300000,
  });
  const rows: any[] = data?.rows || [];
  const opts = rows.length ? rows.filter((r: any) => r.is_active !== 'N')
    : isError ? FALLBACK : [];
  return (
    <Select value={value} onChange={e => onChange(e.target.value)} className={className}>
      {includeCredit && <option value="CREDIT">Credit / Due</option>}
      {opts.map((m: any) => <option key={m.method_code} value={m.method_code}>{m.method_name}</option>)}
      {!opts.length && value && <option value={value}>{value}</option>}
    </Select>
  );
}
