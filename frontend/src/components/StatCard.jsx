import { ArrowUpRight } from 'lucide-react';
import Panel from './Panel';

export default function StatCard({ label, value, helper, accent = 'var(--accent-rust)', delay = 0 }) {
  return (
    <Panel className="stat-card relative overflow-hidden" delay={delay}>
      <div
        className="absolute inset-x-0 top-0 h-1"
        style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }}
      />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow mb-3">{label}</p>
          <p className="heading-display text-3xl font-bold">{value}</p>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">{helper}</p>
        </div>
        <div
          className="flex h-11 w-11 items-center justify-center rounded-2xl"
          style={{ background: `${accent}1A`, color: accent }}
        >
          <ArrowUpRight size={18} />
        </div>
      </div>
    </Panel>
  );
}
