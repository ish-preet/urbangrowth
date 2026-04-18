import { motion } from 'framer-motion';
import { Building2, DatabaseZap, LayoutDashboard, LogOut, Map, Menu, ShieldCheck, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { classNames } from '../lib/format';

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Map Intelligence', to: '/map', icon: Map },
  { label: 'Zone Explorer', to: '/zones', icon: Building2 },
  { label: 'Admin Control', to: '/admin', icon: ShieldCheck, adminOnly: true },
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pageTitle = useMemo(() => {
    const current = navItems.find((item) => location.pathname.startsWith(item.to));
    return current?.label || 'UrbanGrowth';
  }, [location.pathname]);

  return (
    <div className="app-shell min-h-screen px-4 py-4 md:px-5 md:py-5">
      <div className="relative flex min-h-[calc(100vh-2rem)] gap-4">
        <div className={classNames(
          'fixed inset-0 z-40 bg-[#102330]/55 backdrop-blur-sm transition-opacity md:hidden',
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        )} onClick={() => setMobileOpen(false)} />

        <motion.aside
          initial={{ x: -18, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className={classNames(
            'panel panel-dark fixed left-4 top-4 z-50 flex h-[calc(100vh-2rem)] w-[290px] flex-col p-5 md:static md:z-auto md:h-auto md:min-h-[calc(100vh-2rem)]',
            mobileOpen ? 'translate-x-0' : '-translate-x-[120%] md:translate-x-0',
          )}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="eyebrow !text-[#e7c785]">Predictive Urban Growth</p>
              <h1 className="heading-display text-2xl font-bold">UrbanGrowth</h1>
            </div>
            <button
              type="button"
              className="md:hidden rounded-full border border-white/10 p-2 text-white"
              onClick={() => setMobileOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          <div className="mt-6 rounded-[26px] border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                <DatabaseZap size={20} />
              </div>
              <div>
                <p className="text-sm font-bold">{user?.fullName}</p>
                <p className="text-xs text-white/70">{user?.role} access</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-white/72">
              Live dashboards, map intelligence, CSV ingestion, and retraining controls for India-focused real estate zone modeling.
            </p>
          </div>

          <nav className="mt-8 flex flex-1 flex-col gap-2">
            {navItems
              .filter((item) => !item.adminOnly || user?.role === 'ADMIN')
              .map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => classNames('sidebar-link', isActive && 'active')}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
          </nav>

          <button type="button" className="button-secondary !bg-white/8 !border-white/10 !text-white" onClick={logout}>
            <LogOut size={16} />
            Sign out
          </button>
        </motion.aside>

        <main className="relative flex-1 md:pl-0">
          <div className="panel panel-strong mb-4 flex items-center justify-between gap-4 px-5 py-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] bg-white/70 md:hidden"
                onClick={() => setMobileOpen(true)}
              >
                <Menu size={18} />
              </button>
              <div>
                <p className="eyebrow">Workspace</p>
                <h2 className="heading-display text-2xl font-bold">{pageTitle}</h2>
              </div>
            </div>
            <div className="hidden items-center gap-3 md:flex">
              <div className="rounded-full border border-[var(--line)] bg-white/65 px-4 py-2 text-sm font-semibold text-[var(--text-secondary)]">
                India zone coverage: Mohali, Chandigarh, Gurgaon, Noida, Bangalore, Pune
              </div>
              <div className="rounded-full bg-[rgba(14,138,123,0.12)] px-4 py-2 text-sm font-bold text-[var(--accent-teal)]">
                Public feed aware
              </div>
            </div>
          </div>

          <Outlet />
        </main>
      </div>
    </div>
  );
}
