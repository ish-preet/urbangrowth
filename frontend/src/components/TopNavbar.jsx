import { Menu, Search, Bell, User } from 'lucide-react';

const pageTitles = {
  dashboard: 'Dashboard Overview',
  map: 'Growth Heatmap',
  zones: 'Zone Explorer',
  infrastructure: 'Infrastructure Projects',
  predictions: 'AI Predictions',
  reports: 'Reports & Export',
};

export default function TopNavbar({ sidebarOpen, setSidebarOpen, currentPage }) {
  return (
    <header className="flex items-center justify-between px-4 md:px-6 py-3 border-b"
      style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg hover:bg-white/5 transition-colors"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Menu size={20} />
        </button>
        <div>
          <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            {pageTitles[currentPage] || 'Dashboard'}
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Real-time urban growth intelligence
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg"
          style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)' }}>
          <Search size={14} style={{ color: 'var(--text-secondary)' }} />
          <input
            type="text"
            placeholder="Search zones..."
            className="bg-transparent border-none outline-none text-xs w-40"
            style={{ color: 'var(--text-primary)' }}
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-white/5 transition-colors"
          style={{ color: 'var(--text-secondary)' }}>
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
            style={{ background: 'var(--accent-red)' }} />
        </button>

        {/* Profile */}
        <div className="flex items-center gap-2 pl-3 border-l" style={{ borderColor: 'var(--border-color)' }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
            style={{ background: 'var(--gradient-primary)', color: 'white' }}>
            IN
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>Investor</p>
            <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>Pro Plan</p>
          </div>
        </div>
      </div>
    </header>
  );
}
