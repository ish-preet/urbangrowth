import { infraProjects } from '../data/dataset';
import { Construction, MapPin, Calendar, IndianRupee, Zap } from 'lucide-react';

const statusColors = {
  'Operational': { bg: 'rgba(16,185,129,0.15)', color: '#34d399', border: 'rgba(16,185,129,0.3)' },
  'Under Construction': { bg: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: 'rgba(59,130,246,0.3)' },
  'In Progress': { bg: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: 'rgba(245,158,11,0.3)' },
  'Nearing Completion': { bg: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: 'rgba(6,182,212,0.3)' },
  'Planned': { bg: 'rgba(139,92,246,0.15)', color: '#a78bfa', border: 'rgba(139,92,246,0.3)' },
};

const impactColors = {
  'Very High': '#ef4444',
  'High': '#f59e0b',
  'Medium': '#10b981',
};

export default function InfraPage() {
  return (
    <div className="space-y-5">
      {/* Header stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Projects', value: infraProjects.length, icon: Construction, color: '#818cf8' },
          { label: 'Under Construction', value: infraProjects.filter(p => p.status === 'Under Construction').length, icon: Zap, color: '#60a5fa' },
          { label: 'Very High Impact', value: infraProjects.filter(p => p.impact === 'Very High').length, icon: Zap, color: '#f87171' },
          { label: 'Cities Impacted', value: new Set(infraProjects.map(p => p.city)).size, icon: MapPin, color: '#34d399' },
        ].map((s, i) => (
          <div key={i} className="glass-card p-4 flex items-center gap-3">
            <div className="p-2 rounded-xl" style={{ background: `${s.color}15` }}>
              <s.icon size={18} style={{ color: s.color }} />
            </div>
            <div>
              <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{s.label}</p>
              <p className="text-xl font-bold" style={{ color: s.color }}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {infraProjects.map((project) => {
          const sc = statusColors[project.status] || statusColors['Planned'];
          return (
            <div key={project.id} className="glass-card p-5 space-y-4" style={{ animation: `fadeInUp 0.5s ease-out ${project.id * 50}ms forwards` }}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-sm font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
                    {project.name}
                  </h3>
                  <p className="text-[11px] mt-1" style={{ color: 'var(--text-secondary)' }}>
                    {project.type} • {project.city}
                  </p>
                </div>
                <span className="stat-badge flex-shrink-0 ml-2"
                  style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}>
                  {project.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-2 rounded-lg" style={{ background: 'var(--bg-secondary)' }}>
                  <div className="flex items-center gap-1.5 mb-1">
                    <Calendar size={10} style={{ color: 'var(--text-secondary)' }} />
                    <span className="text-[9px]" style={{ color: 'var(--text-secondary)' }}>Completion</span>
                  </div>
                  <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{project.estimatedCompletion}</p>
                </div>
                <div className="p-2 rounded-lg" style={{ background: 'var(--bg-secondary)' }}>
                  <div className="flex items-center gap-1.5 mb-1">
                    <IndianRupee size={10} style={{ color: 'var(--text-secondary)' }} />
                    <span className="text-[9px]" style={{ color: 'var(--text-secondary)' }}>Budget</span>
                  </div>
                  <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{project.budget}</p>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1 mb-2">
                  <Zap size={10} style={{ color: impactColors[project.impact] }} />
                  <span className="text-[9px] font-semibold" style={{ color: impactColors[project.impact] }}>
                    {project.impact} Impact
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {project.impactZones.map((zone, i) => (
                    <span key={i} className="px-2 py-1 rounded-md text-[10px] font-medium"
                      style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
                      {zone}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
