import { CalendarDays, LayoutDashboard, LogOut, Menu, Scissors, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const links = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/services', label: 'Services', icon: Scissors },
    { to: '/bookings', label: 'My bookings', icon: CalendarDays },
    ...(user?.role === 'Admin' ? [{ to: '/admin', label: 'Admin', icon: ShieldCheck }] : []),
  ];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <NavLink to="/dashboard" className="flex items-center gap-2 font-bold tracking-tight text-ink">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white"><Scissors size={18} /></span>
            <span>Hamilton <span className="text-brand">Services</span></span>
          </NavLink>
          <nav className="hidden items-center gap-1 md:flex">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
                <Icon size={16} />{label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <div className="text-right">
              <p className="text-sm font-semibold text-ink">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.role}</p>
            </div>
            <button className="icon-button" aria-label="Sign out" onClick={() => { logout(); navigate('/login'); }}>
              <LogOut size={18} />
            </button>
          </div>
          <button className="icon-button md:hidden" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {open && <nav className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink onClick={() => setOpen(false)} key={to} to={to} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 hover:bg-mist">
              <Icon size={17} />{label}
            </NavLink>
          ))}
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-600 hover:bg-mist" onClick={() => { logout(); navigate('/login'); }}>
            <LogOut size={17} />Sign out
          </button>
        </nav>}
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"><Outlet /></main>
      <footer className="border-t border-slate-200 bg-white px-4 py-5 text-center text-xs text-slate-400">
        Hamilton Services · Your local service booking desk
      </footer>
    </div>
  );
}
