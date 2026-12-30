import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './lib/auth';
import { subscribeLive } from './lib/live';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Sales from './pages/Sales';
import Purchases from './pages/Purchases';
import ManuLedger from './pages/ManuLedger';
import Medicines from './pages/Medicines';
import Inventory from './pages/Inventory';
import { Customers, Suppliers } from './pages/Parties';
import Expenses from './pages/Expenses';
import Finance from './pages/Finance';
import Reports from './pages/Reports';
import Admin from './pages/Admin';
import About from './pages/About';
import { Spinner } from './components/ui';

const qc = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } });

function Guard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center"><Spinner label="Loading…" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

// Live sync: server-sent events -> invalidate active queries only.
// Refetches list/table data; never resets open forms, inputs, or POS cart.
function LiveSync() {
  const qc = useQueryClient();
  useEffect(() => subscribeLive(() => qc.invalidateQueries()), [qc]);
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <LiveSync />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<Guard><Layout /></Guard>}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/pos" element={<POS />} />
              <Route path="/sales" element={<Sales />} />
              <Route path="/purchases" element={<Purchases />} />
              <Route path="/mfr-ledger" element={<ManuLedger />} />
              <Route path="/medicines" element={<Medicines />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/suppliers" element={<Suppliers />} />
              <Route path="/expenses" element={<Expenses />} />
              <Route path="/finance" element={<Finance />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/about" element={<About />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
