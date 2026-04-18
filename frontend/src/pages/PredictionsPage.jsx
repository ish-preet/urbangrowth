import { useMemo } from 'react';
import { zones, getTopGrowthZones, getUndervaluedZones } from '../data/dataset';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis, Legend
} from 'recharts';
import { BrainCircuit, TrendingUp, Sparkles, Target } from 'lucide-react';

export default function PredictionsPage({ filters }) {
  const topZones = useMemo(() => getTopGrowthZones(15), []);
  const undervalued = useMemo(() => getUndervaluedZones(10), []);

  const timeHorizon = filters.timeHorizon || '24';

  // Scatter data: Price vs Growth Score
  const scatterData = zones.map(z => ({
    x: z.buyPrice,
    y: z.growthScore,
    z: z.listings,
    name: z.area,
    city: z.city,
    classification: z.classification,
  }));

  // Radar data for top 5 zones
  const radarZones = topZones.slice(0, 5);
  const radarData = [
    { subject: 'Growth Score', ...Object.fromEntries(radarZones.map(z => [z.area, z.growthScore])) },
    { subject: 'Metro Prox', ...Object.fromEntries(radarZones.map(z => [z.area, Math.max(0, 100 - z.distanceMetro * 10)])) },
    { subject: 'Rental Yield', ...Object.fromEntries(radarZones.map(z => [z.area, z.rentalYield * 20])) },
    { subject: 'Infra Score', ...Object.fromEntries(radarZones.map(z => [z.area, z.infraProjects.length * 25])) },
    { subject: 'Search Demand', ...Object.fromEntries(radarZones.map(z => [z.area, z.searchDemand])) },
    { subject: 'Builder Activity', ...Object.fromEntries(radarZones.map(z => [z.area, z.builderActivity === 'Very High' ? 100 : z.builderActivity === 'High' ? 75 : z.builderActivity === 'Medium' ? 50 : 25])) },
  ];

  const radarColors = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  // Forecast bars
  const forecastData = topZones.slice(0, 10).map(z => ({
    name: z.area.length > 14 ? z.area.substring(0, 14) + '…' : z.area,
    forecast24: z.forecast24,
    forecast60: z.forecast60,
  }));

  return (
    <div className="space-y-5">
      {/* AI Header */}
      <div className="glass-card p-5" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.1))' }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded-xl" style={{ background: 'rgba(139,92,246,0.2)' }}>
            <BrainCircuit size={20} style={{ color: '#a78bfa' }} />
          </div>
          <div>
            <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>AI Growth Engine</h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              ML-powered predictions using XGBoost • Infrastructure signals • Market trends
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
            <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>Model Accuracy</p>
            <p className="text-lg font-bold" style={{ color: '#34d399' }}>87.3%</p>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
            <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>Zones Analyzed</p>
            <p className="text-lg font-bold" style={{ color: '#818cf8' }}>{zones.length}</p>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
            <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>Features Used</p>
            <p className="text-lg font-bold" style={{ color: '#fbbf24' }}>14</p>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
            <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>Last Updated</p>
            <p className="text-lg font-bold" style={{ color: '#22d3ee' }}>Today</p>
          </div>
        </div>
      </div>

      {/* Forecast Chart */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={16} style={{ color: '#818cf8' }} />
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Price Appreciation Forecast</h3>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={forecastData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2540" />
            <XAxis dataKey="name" tick={{ fill: '#8b92a8', fontSize: 10 }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fill: '#8b92a8', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => `${v}%`} />
            <Tooltip contentStyle={{ background: '#1a1f35', border: '1px solid #2a3050', borderRadius: 12, fontSize: 11 }}
              labelStyle={{ color: '#f0f2f8', fontWeight: 600 }} formatter={v => `${v}%`} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#8b92a8' }} />
            <Bar dataKey="forecast24" name="24 Month" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={16} />
            <Bar dataKey="forecast60" name="60 Month" fill="#06b6d4" radius={[4, 4, 0, 0]} barSize={16} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Radar Chart */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={16} style={{ color: '#fbbf24' }} />
            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Multi-Factor Analysis (Top 5)</h3>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#2a3050" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#8b92a8', fontSize: 10 }} />
              <PolarRadiusAxis tick={{ fill: '#8b92a8', fontSize: 9 }} domain={[0, 100]} />
              {radarZones.map((z, i) => (
                <Radar key={z.id} name={z.area} dataKey={z.area} stroke={radarColors[i]} fill={radarColors[i]} fillOpacity={0.15} strokeWidth={2} />
              ))}
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 10, color: '#8b92a8' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Scatter: Price vs Score */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Target size={16} style={{ color: '#10b981' }} />
            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Price vs Growth Score</h3>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2540" />
              <XAxis dataKey="x" name="Price" tick={{ fill: '#8b92a8', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => `₹${v/1000}K`} />
              <YAxis dataKey="y" name="Score" tick={{ fill: '#8b92a8', fontSize: 10 }} tickLine={false} axisLine={false} domain={[30, 100]} />
              <ZAxis dataKey="z" range={[40, 200]} />
              <Tooltip contentStyle={{ background: '#1a1f35', border: '1px solid #2a3050', borderRadius: 12, fontSize: 11 }}
                labelStyle={{ color: '#f0f2f8' }}
                formatter={(value, name) => {
                  if (name === 'Price') return `₹${value}/sqft`;
                  return value;
                }}
              />
              <Scatter data={scatterData.filter(d => d.classification === 'Hot')} fill="#ef4444" name="Hot" />
              <Scatter data={scatterData.filter(d => d.classification === 'Warm')} fill="#f59e0b" name="Warm" />
              <Scatter data={scatterData.filter(d => d.classification === 'Stable')} fill="#10b981" name="Stable" />
              <Scatter data={scatterData.filter(d => d.classification === 'Risky')} fill="#8b5cf6" name="Risky" />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#8b92a8' }} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Undervalued Opportunities */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Target size={16} style={{ color: '#34d399' }} />
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            AI-Detected Undervalued Zones
          </h3>
          <span className="text-[10px] px-2 py-0.5 rounded-md" style={{ background: 'rgba(16,185,129,0.1)', color: '#34d399' }}>
            High Growth + Low Price
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
          {undervalued.map((z) => (
            <div key={z.id} className="p-3 rounded-xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{z.area}</span>
                <span className="text-[10px] font-semibold" style={{ color: '#f87171' }}>{z.growthScore}/100</span>
              </div>
              <p className="text-[10px] mb-2" style={{ color: 'var(--text-secondary)' }}>{z.city}</p>
              <div className="flex justify-between text-[10px]">
                <span style={{ color: 'var(--text-secondary)' }}>₹{z.buyPrice}/sqft</span>
                <span style={{ color: '#34d399' }}>+{timeHorizon === '24' ? z.forecast24 : z.forecast60}% in {timeHorizon}M</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
