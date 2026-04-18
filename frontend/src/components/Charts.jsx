import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { monthlyTrends, rentalVsBuy } from '../data/dataset';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;
  return (
    <div style={{ background: '#1a1f35', border: '1px solid #2a3050', borderRadius: 12, padding: '12px 16px' }}>
      <p style={{ color: '#f0f2f8', fontWeight: 600, fontSize: 12, marginBottom: 6 }}>{label}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: entry.color, fontSize: 11, margin: '2px 0' }}>
          {entry.name}: ₹{entry.value?.toLocaleString('en-IN')}
        </p>
      ))}
    </div>
  );
};

export function PriceTrendChart() {
  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Price Trend (₹/sqft)</h3>
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>Average price per sqft over 12 months</p>
        </div>
        <span className="stat-badge badge-hot">Live</span>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={monthlyTrends}>
          <defs>
            <linearGradient id="colorMohali" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorGurgaon" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorNoida" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorBangalore" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2540" />
          <XAxis dataKey="month" tick={{ fill: '#8b92a8', fontSize: 10 }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fill: '#8b92a8', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => `₹${v/1000}K`} />
          <Tooltip content={<CustomTooltip />} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#8b92a8' }} />
          <Area type="monotone" dataKey="mohali" name="Mohali" stroke="#8b5cf6" fill="url(#colorMohali)" strokeWidth={2} dot={false} />
          <Area type="monotone" dataKey="gurgaon" name="Gurgaon" stroke="#3b82f6" fill="url(#colorGurgaon)" strokeWidth={2} dot={false} />
          <Area type="monotone" dataKey="noida" name="Noida" stroke="#10b981" fill="url(#colorNoida)" strokeWidth={2} dot={false} />
          <Area type="monotone" dataKey="bangalore" name="Bangalore" stroke="#f59e0b" fill="url(#colorBangalore)" strokeWidth={2} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RentVsBuyChart() {
  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Rent vs Buy Comparison</h3>
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>Average buy price vs rent across cities</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={rentalVsBuy} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2540" />
          <XAxis dataKey="city" tick={{ fill: '#8b92a8', fontSize: 10 }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fill: '#8b92a8', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => `₹${v/1000}K`} />
          <Tooltip content={<CustomTooltip />} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#8b92a8' }} />
          <Bar dataKey="avgBuy" name="Avg Buy (₹/sqft)" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={18} />
          <Bar dataKey="avgRent" name="Avg Rent (₹/mo)" fill="#06b6d4" radius={[4, 4, 0, 0]} barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GrowthComparisonChart({ data }) {
  const chartData = data.slice(0, 12).map(z => ({
    name: z.area.length > 12 ? z.area.substring(0, 12) + '…' : z.area,
    score: z.growthScore,
    forecast24: z.forecast24,
    forecast60: z.forecast60,
  }));

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Growth Score Comparison</h3>
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>Top zones by predicted growth</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2540" horizontal={false} />
          <XAxis type="number" tick={{ fill: '#8b92a8', fontSize: 10 }} tickLine={false} axisLine={false} domain={[0, 100]} />
          <YAxis dataKey="name" type="category" tick={{ fill: '#8b92a8', fontSize: 10 }} tickLine={false} axisLine={false} width={100} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="score" name="Growth Score" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={14} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonthlyAppreciationChart() {
  const data = monthlyTrends.map((item, i) => {
    if (i === 0) return { month: item.month, mohali: 0, gurgaon: 0, noida: 0, pune: 0 };
    const prev = monthlyTrends[i - 1];
    return {
      month: item.month,
      mohali: +((item.mohali - prev.mohali) / prev.mohali * 100).toFixed(2),
      gurgaon: +((item.gurgaon - prev.gurgaon) / prev.gurgaon * 100).toFixed(2),
      noida: +((item.noida - prev.noida) / prev.noida * 100).toFixed(2),
      pune: +((item.pune - prev.pune) / prev.pune * 100).toFixed(2),
    };
  }).slice(1);

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Monthly Appreciation %</h3>
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>Month-over-month price change</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2540" />
          <XAxis dataKey="month" tick={{ fill: '#8b92a8', fontSize: 10 }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fill: '#8b92a8', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => `${v}%`} />
          <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: '#1a1f35', border: '1px solid #2a3050', borderRadius: 12, fontSize: 11 }} labelStyle={{ color: '#f0f2f8', fontWeight: 600 }} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#8b92a8' }} />
          <Line type="monotone" dataKey="mohali" name="Mohali" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="gurgaon" name="Gurgaon" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="noida" name="Noida" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="pune" name="Pune" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
