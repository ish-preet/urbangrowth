import { TrendingUp, TrendingDown, Flame, Droplets, Target, AlertTriangle, Building, ArrowUpRight } from 'lucide-react';
import { zones, getTopGrowthZones, getBestRentalYield, getUndervaluedZones, getHighCompetitionZones, infraProjects } from '../data/dataset';

const cards = [
  {
    title: 'Top Growth Zones',
    getValue: () => getTopGrowthZones(1)[0]?.area || '-',
    getSub: () => `Score: ${getTopGrowthZones(1)[0]?.growthScore}/100`,
    icon: Flame,
    gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    iconBg: 'rgba(239, 68, 68, 0.15)',
  },
  {
    title: 'Best Rental Yield',
    getValue: () => getBestRentalYield(1)[0]?.area || '-',
    getSub: () => `Yield: ${getBestRentalYield(1)[0]?.rentalYield}%`,
    icon: Droplets,
    gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
    iconBg: 'rgba(59, 130, 246, 0.15)',
  },
  {
    title: 'Undervalued Areas',
    getValue: () => getUndervaluedZones(1)[0]?.area || '-',
    getSub: () => `₹${getUndervaluedZones(1)[0]?.buyPrice}/sqft`,
    icon: Target,
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    iconBg: 'rgba(16, 185, 129, 0.15)',
  },
  {
    title: 'High Competition',
    getValue: () => getHighCompetitionZones(1)[0]?.area || '-',
    getSub: () => `${getHighCompetitionZones(1)[0]?.listings} listings`,
    icon: AlertTriangle,
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    iconBg: 'rgba(245, 158, 11, 0.15)',
  },
  {
    title: 'New Govt Projects',
    getValue: () => `${infraProjects.length} Active`,
    getSub: () => `${infraProjects.filter(p => p.impact === 'Very High').length} Very High Impact`,
    icon: Building,
    gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
    iconBg: 'rgba(139, 92, 246, 0.15)',
  },
];

export default function StatCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {cards.map((card, index) => (
        <div
          key={index}
          className="glass-card p-4 cursor-pointer group"
          style={{ animationDelay: `${index * 80}ms`, animation: 'fadeInUp 0.5s ease-out forwards' }}
        >
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 rounded-xl" style={{ background: card.iconBg }}>
              <card.icon size={18} style={{ color: card.gradient.includes('ef4444') ? '#f87171' : card.gradient.includes('3b82f6') ? '#60a5fa' : card.gradient.includes('10b981') ? '#34d399' : card.gradient.includes('f59e0b') ? '#fbbf24' : '#a78bfa' }} />
            </div>
            <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: 'var(--text-secondary)' }} />
          </div>
          <p className="text-[11px] font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
            {card.title}
          </p>
          <p className="text-base font-bold mb-0.5" style={{ color: 'var(--text-primary)' }}>
            {card.getValue()}
          </p>
          <p className="text-[11px]" style={{ color: 'var(--accent-green)' }}>
            {card.getSub()}
          </p>
        </div>
      ))}
    </div>
  );
}
