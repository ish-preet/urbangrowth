import { useEffect, useMemo, useState, startTransition } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, AlertTriangle, Compass, Sparkles, TrainFront } from 'lucide-react';
import { motion } from 'framer-motion';
import LoadingState from '../components/LoadingState';
import Panel from '../components/Panel';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { classificationClass, formatCompactInr, formatPercent, scoreColor } from '../lib/format';

const trendPalette = ['#cb6b39', '#0e8a7b', '#30577a', '#a9831f', '#7b5b92', '#4d728d'];

function OpportunityList({ title, icon: Icon, items, helper }) {
  return (
    <Panel className="h-full">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">{helper}</p>
          <h3 className="mt-2 text-xl font-bold">{title}</h3>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(14,138,123,0.1)] text-[var(--accent-teal)]">
          <Icon size={18} />
        </div>
      </div>
      <div className="space-y-3">
        {items.map((zone) => (
          <div key={zone.id} className="rounded-[22px] border border-[var(--line)] bg-white/55 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-bold">{zone.area}</p>
                <p className="text-sm text-[var(--text-secondary)]">{zone.city}</p>
              </div>
              <span className={classificationClass(zone.classification)}>{zone.classification}</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
              <div>
                <p className="text-[var(--text-secondary)]">Growth</p>
                <p className="font-semibold">{Number(zone.growthScore).toFixed(1)}</p>
              </div>
              <div>
                <p className="text-[var(--text-secondary)]">Yield</p>
                <p className="font-semibold">{formatPercent(zone.rentalYield)}</p>
              </div>
              <div>
                <p className="text-[var(--text-secondary)]">24M</p>
                <p className="font-semibold">{formatPercent(zone.forecast24m)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export default function DashboardPage() {
  const { token } = useAuth();
  const [city, setCity] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiFetch(`/api/dashboard${city ? `?city=${encodeURIComponent(city)}` : ''}`, { token })
      .then((response) => {
        if (active) {
          setDashboard(response);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [city, token]);

  const trendKeys = useMemo(() => {
    if (!dashboard?.trendSeries?.length) {
      return [];
    }
    return Object.keys(dashboard.trendSeries[0]).filter((key) => key !== 'month');
  }, [dashboard]);

  if (loading) {
    return <LoadingState label="Loading dashboard intelligence" />;
  }

  return (
    <div className="space-y-5">
      <Panel className="ambient-grid overflow-hidden">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="eyebrow">Investor command layer</p>
            <h1 className="heading-display mt-3 text-3xl font-bold md:text-5xl">
              Future growth zones surfaced from price momentum, rent strength, infra impact, and execution risk.
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--text-secondary)] md:text-base">
              This dashboard blends live platform signals with public infrastructure context and ML scoring so teams can compare upside, value, and timing before capital is deployed.
            </p>
          </div>
          <div className="rounded-[28px] border border-[var(--line)] bg-white/60 p-5">
            <p className="text-sm font-semibold text-[var(--text-secondary)]">City focus</p>
            <select
              className="field-select mt-3"
              value={city}
              onChange={(event) => startTransition(() => setCity(event.target.value))}
            >
              <option value="">All supported cities</option>
              {dashboard?.supportedCities?.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {dashboard.metricCards.map((metric) => (
                <div key={metric.label} className="rounded-[22px] border border-[var(--line)] bg-white/70 p-4">
                  <p className="text-xs uppercase tracking-[0.14em] text-[var(--text-secondary)]">{metric.label}</p>
                  <p className="mt-2 text-lg font-bold">{metric.value}</p>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">{metric.helper}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Tracked zones" value={dashboard.overview.zonesTracked} helper="Core investment zones scored across active cities." accent="#cb6b39" delay={0.02} />
        <StatCard label="Avg growth score" value={`${Number(dashboard.overview.averageGrowthScore).toFixed(1)}/100`} helper="Weighted by current projected appreciation strength." accent="#0e8a7b" delay={0.06} />
        <StatCard label="Avg rental yield" value={formatPercent(dashboard.overview.averageRentalYield)} helper="Income efficiency across the current filtered universe." accent="#a9831f" delay={0.1} />
        <StatCard label="Hot zones" value={dashboard.overview.hotZones} helper="Zones above the 85+ growth conviction threshold." accent="#30577a" delay={0.14} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel>
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Price momentum</p>
              <h3 className="mt-2 text-xl font-bold">Multi-city pricing trajectory</h3>
            </div>
            <div className="rounded-full bg-[rgba(203,107,57,0.1)] px-4 py-2 text-sm font-bold text-[var(--accent-rust)]">
              Last refreshed {new Date(dashboard.generatedAt).toLocaleString()}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={330}>
            <LineChart data={dashboard.trendSeries}>
              <CartesianGrid stroke="rgba(16,35,48,0.08)" strokeDasharray="4 4" />
              <XAxis dataKey="month" tick={{ fill: '#5f6973', fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: '#5f6973', fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 18, border: '1px solid rgba(16,35,48,0.1)' }}
                wrapperClassName="chart-tooltip"
              />
              <Legend />
              {trendKeys.map((key, index) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={trendPalette[index % trendPalette.length]}
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </Panel>

        <Panel>
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">City benchmark</p>
              <h3 className="mt-2 text-xl font-bold">Growth score by city</h3>
            </div>
            <div className="rounded-full border border-[var(--line)] bg-white/65 px-4 py-2 text-sm text-[var(--text-secondary)]">
              Avg risk: {Number(dashboard.overview.averageRiskScore).toFixed(1)}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={330}>
            <BarChart data={dashboard.cityPerformance}>
              <CartesianGrid stroke="rgba(16,35,48,0.08)" strokeDasharray="4 4" />
              <XAxis dataKey="city" tick={{ fill: '#5f6973', fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: '#5f6973', fontSize: 12 }} tickLine={false} axisLine={false} domain={[0, 100]} />
              <Tooltip wrapperClassName="chart-tooltip" />
              <Bar dataKey="avgGrowthScore" radius={[14, 14, 4, 4]}>
                {dashboard.cityPerformance.map((cityRow) => (
                  <Cell key={cityRow.city} fill={scoreColor(Number(cityRow.avgGrowthScore))} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <OpportunityList title="Top Growth Zones" helper="Capital deployment shortlist" icon={Sparkles} items={dashboard.topGrowthZones} />
        <OpportunityList title="Undervalued Areas" helper="Value before repricing" icon={Compass} items={dashboard.undervaluedAreas} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <OpportunityList title="Rental Yield Leaders" helper="Cash-flow strength" icon={Activity} items={dashboard.rentalYieldLeaders} />
        <OpportunityList title="Infrastructure Impact Zones" helper="Transit and road spillover" icon={TrainFront} items={dashboard.infrastructureImpactZones} />
        <Panel className="h-full">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Risk analysis</p>
              <h3 className="mt-2 text-xl font-bold">Watchlist and downside map</h3>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(123,91,146,0.1)] text-[var(--accent-berry)]">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-[22px] border border-[var(--line)] bg-white/55 p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]">High</p>
              <p className="mt-2 text-2xl font-bold">{dashboard.riskAnalysis.highRiskZones}</p>
            </div>
            <div className="rounded-[22px] border border-[var(--line)] bg-white/55 p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]">Medium</p>
              <p className="mt-2 text-2xl font-bold">{dashboard.riskAnalysis.mediumRiskZones}</p>
            </div>
            <div className="rounded-[22px] border border-[var(--line)] bg-white/55 p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]">Low</p>
              <p className="mt-2 text-2xl font-bold">{dashboard.riskAnalysis.lowRiskZones}</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {dashboard.riskAnalysis.watchlist.map((zone) => (
              <div key={zone.id} className="rounded-[22px] border border-[var(--line)] bg-white/55 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold">{zone.area}</p>
                    <p className="text-sm text-[var(--text-secondary)]">{zone.city}</p>
                  </div>
                  <span className={classificationClass(zone.classification)}>{zone.classification}</span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                  <span>Risk score: <strong>{Number(zone.riskScore).toFixed(1)}</strong></span>
                  <span>Buy price: <strong>{formatCompactInr(zone.buyPrice)}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel>
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Infrastructure pipeline</p>
            <h3 className="mt-2 text-xl font-bold">Projects shaping the next growth cycle</h3>
          </div>
          <div className="rounded-full border border-[var(--line)] bg-white/65 px-4 py-2 text-sm text-[var(--text-secondary)]">
            {dashboard.infrastructurePipeline.length} public signal projects
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {dashboard.infrastructurePipeline.map((project, index) => (
            <motion.div
              key={`${project.city}-${project.name}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.04 }}
              className="rounded-[24px] border border-[var(--line)] bg-white/55 p-4"
            >
              <p className="text-xs uppercase tracking-[0.14em] text-[var(--text-secondary)]">{project.city}</p>
              <h4 className="mt-2 text-lg font-bold">{project.name}</h4>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">{project.type} • {project.status}</p>
              <p className="mt-4 text-sm">{project.description}</p>
            </motion.div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
