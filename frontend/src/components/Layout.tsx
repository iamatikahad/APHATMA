import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingCart, ReceiptText, Truck, Pill, Boxes, Users, Building2,
  Wallet, Landmark, BarChart3, Settings, LogOut, Menu, ChevronDown, UserCog, Info, PanelLeftClose, PanelLeftOpen,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { cn } from './ui';

const NAV: { group: string; items: { to: string; label: string; icon: any; end?: boolean }[] }[] = [
  { group: 'Overview', items: [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/pos', label: 'POS / Billing', icon: ShoppingCart },
  ]},
  { group: 'Sales', items: [
    { to: '/sales', label: 'Sales & Invoices', icon: ReceiptText },
    { to: '/purchases', label: 'Purchases', icon: Truck },
    { to: '/mfr-ledger', label: 'Mfr Ledger', icon: Landmark },
  ]},
  { group: 'Inventory', items: [
    { to: '/medicines', label: 'Medicines', icon: Pill },
    { to: '/inventory', label: 'Inventory', icon: Boxes },
  ]},
  { group: 'Partners', items: [
    { to: '/customers', label: 'Customers', icon: Users },
    { to: '/suppliers', label: 'Suppliers', icon: Building2 },
  ]},
  { group: 'Finance', items: [
    { to: '/expenses', label: 'Expenses', icon: Wallet },
    { to: '/finance', label: 'Finance & Accounts', icon: Landmark },
    { to: '/reports', label: 'Reports', icon: BarChart3 },
  ]},
  { group: 'System', items: [
    { to: '/admin', label: 'Administration', icon: Settings },
    { to: '/about', label: 'About', icon: Info },
  ]},
];

const TITLES: Record<string, string> = {
  '/': 'Dashboard', '/pos': 'POS / Billing', '/sales': 'Sales & Invoices', '/purchases': 'Purchases', '/mfr-ledger': 'Manufacturer Ledger',
  '/medicines': 'Medicines', '/inventory': 'Inventory', '/customers': 'Customers', '/suppliers': 'Suppliers',
  '/expenses': 'Expenses', '/finance': 'Finance & Accounts', '/reports': 'Reports',
  '/admin': 'Administration', '/about': 'About',
};

function Sidebar({ collapsed, setOpen }: { collapsed: boolean; setOpen: (v: boolean) => void }) {
  return (
    <div className="flex h-full flex-col bg-navy-950 text-slate-300">
      {/* brand */}
      <div className={cn('flex h-16 items-center border-b border-white/10', collapsed ? 'justify-center px-2' : 'gap-3 px-5')}>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand-600 text-white"><Pill size={19} /></div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="truncate text-sm font-bold tracking-tight text-white">A Pharma ERP</div>
            <div className="truncate text-[10px] font-medium uppercase tracking-widest text-slate-400">by Kignature</div>
          </div>
        )}
      </div>
      {/* nav */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-4">
        {NAV.map(g => (
          <div key={g.group} className="mb-4">
            {!collapsed && <div className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">{g.group}</div>}
            {collapsed && <div className="mx-3 mb-2 border-t border-white/10" />}
            {g.items.map(n => (
              <NavLink key={n.to} to={n.to} end={n.end} onClick={() => setOpen(false)}
                className={({ isActive }) => cn(
                  'group relative mb-0.5 flex items-center rounded-md text-[13px] font-medium transition-colors',
                  collapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3 py-2',
                  isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100')}>
                {({ isActive }) => (<>
                  {isActive && <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r bg-brand-500" />}
                  <n.icon size={17} className={cn('shrink-0', isActive ? 'text-brand-400' : 'text-slate-500 group-hover:text-slate-300')} />
                  {!collapsed && <span className="truncate">{n.label}</span>}
                </>)}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      {/* footer */}
      {!collapsed && (
        <div className="border-t border-white/10 px-4 py-3 text-[10px] leading-4 text-slate-500">
          <div>v1.1.0 Enterprise · Oracle 19c</div>
          <div>Powered by Kignature LLC</div>
          <div>© 2026 Kignature LLC</div>
        </div>
      )}
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);       // mobile drawer
  const [collapsed, setCollapsed] = useState(false); // desktop rail
  const [menu, setMenu] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();
  const title = TITLES[loc.pathname] || 'A Pharma ERP';

  return (
    <div className="flex h-screen overflow-hidden print:h-auto print:overflow-visible">
      {/* desktop sidebar */}
      <aside className={cn('hidden shrink-0 transition-[width] duration-200 lg:block', collapsed ? 'w-[68px]' : 'w-60')}>
        <Sidebar collapsed={collapsed} setOpen={setOpen} />
      </aside>
      {/* mobile sidebar */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/60" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64"><Sidebar collapsed={false} setOpen={setOpen} /></aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* topbar */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:px-6">
          <div className="flex items-center gap-3">
            <button className="btn-ghost !h-8 !w-8 !p-0 lg:hidden" onClick={() => setOpen(true)}><Menu size={18} /></button>
            <button className="btn-ghost hidden !h-8 !w-8 !p-0 lg:inline-flex" onClick={() => setCollapsed(c => !c)} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
              {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="hidden text-slate-400 sm:inline">A Pharma ERP</span>
              <span className="hidden text-slate-300 sm:inline">/</span>
              <span className="font-semibold text-navy-900">{title}</span>
            </div>
          </div>
          <div className="relative">
            <button className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 hover:bg-slate-100" onClick={() => setMenu(m => !m)}>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-800 text-xs font-bold text-white">
                {user?.full_name?.slice(0, 2).toUpperCase()}
              </div>
              <div className="hidden text-left sm:block">
                <div className="text-[13px] font-semibold leading-tight text-slate-700">{user?.full_name}</div>
                <div className="text-[11px] leading-tight text-slate-400">{user?.role_name}</div>
              </div>
              <ChevronDown size={15} className="text-slate-400" />
            </button>
            {menu && (
              <div className="absolute right-0 top-11 z-50 w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg" onMouseLeave={() => setMenu(false)}>
                <button className="flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50" onClick={() => { setMenu(false); nav('/about'); }}>
                  <Info size={15} /> About Software
                </button>
                <button className="flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50" onClick={() => { setMenu(false); nav('/admin'); }}>
                  <UserCog size={15} /> Profile &amp; Admin
                </button>
                <div className="my-1 border-t border-slate-100" />
                <button className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50" onClick={logout}>
                  <LogOut size={15} /> Sign out
                </button>
              </div>
            )}
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 print:h-auto print:overflow-visible lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
