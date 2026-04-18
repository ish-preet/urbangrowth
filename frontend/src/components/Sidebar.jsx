import {
  LayoutDashboard, Map, Building2, Construction,
  BrainCircuit, FileBarChart, Star, Settings, LogOut, TrendingUp
} from 'lucide-react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'map', label: 'Heatmap', icon: Map },
  { id: 'zones', label: 'Zone Explorer', icon: Building2 },
  { id: 'infrastructure', label: 'Infrastructure', icon: Construction },
  { id: 'predictions', label: 'AI Predictions', icon: BrainCircuit },
  { id: 'reports', label: 'Reports', icon: FileBarChart },
];

export default function Sidebar({ currentPage, setCurrentPage, sidebarOpen, setSidebarOpen }) {
  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`sidebar fixed md:static z-50 h-full flex flex-col transition-all duration-300 ease-in-out ${
          sidebarOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full md:w-16 md:translate-x-0'
        }`}
        style={{ minHeight: '100vh' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'var(--gradient-primary)' }}>
            <TrendingUp size={18} color="white" />
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden">
              <h1 className="text-sm font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                UrbanGrowth
              </h1>
              <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                Predictive Analytics
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className={`text-[10px] font-semibold uppercase tracking-wider mb-3 px-3 ${!sidebarOpen ? 'hidden' : ''}`}
            style={{ color: 'var(--text-secondary)' }}>
            Main Menu
          </p>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setCurrentPage(item.id);
                if (window.innerWidth < 768) setSidebarOpen(false);
              }}
              className={`sidebar-link w-full ${currentPage === item.id ? 'active' : ''}`}
              title={!sidebarOpen ? item.label : undefined}
            >
              <item.icon size={18} className="flex-shrink-0" />
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* Bottom */}
        <div className="px-3 py-4 border-t border-white/5 space-y-1">
          <button className="sidebar-link w-full" title={!sidebarOpen ? 'Settings' : undefined}>
            <Settings size={18} className="flex-shrink-0" />
            {sidebarOpen && <span>Settings</span>}
          </button>
          {sidebarOpen && (
            <div className="mx-2 mt-3 p-3 rounded-xl" style={{ background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.15)' }}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
                  style={{ background: 'var(--gradient-primary)', color: 'white' }}>
                  AI
                </div>
                <div>
                  <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>Pro Analytics</p>
                  <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>ML-Powered</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
