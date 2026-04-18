import { cities } from '../data/dataset';

export default function FilterPanel({ filters, setFilters }) {
  const handleChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      city: '', budgetMin: '', budgetMax: '',
      propertyType: '', riskLevel: '', growthScoreMin: '', timeHorizon: '24',
    });
  };

  const hasActiveFilters = Object.values(filters).some(v => v && v !== '24');

  return (
    <div className="glass-card p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          Filters
        </h3>
        {hasActiveFilters && (
          <button onClick={clearFilters} className="text-xs font-medium" style={{ color: '#818cf8' }}>
            Clear All
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        <div>
          <label className="block text-[10px] font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>City</label>
          <select className="input-field text-xs py-2" value={filters.city} onChange={e => handleChange('city', e.target.value)}>
            <option value="">All Cities</option>
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Min Budget</label>
          <select className="input-field text-xs py-2" value={filters.budgetMin} onChange={e => handleChange('budgetMin', e.target.value)}>
            <option value="">Any</option>
            <option value="3000">₹3,000/sqft</option>
            <option value="5000">₹5,000/sqft</option>
            <option value="7000">₹7,000/sqft</option>
            <option value="10000">₹10,000/sqft</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Max Budget</label>
          <select className="input-field text-xs py-2" value={filters.budgetMax} onChange={e => handleChange('budgetMax', e.target.value)}>
            <option value="">Any</option>
            <option value="5000">₹5,000/sqft</option>
            <option value="7000">₹7,000/sqft</option>
            <option value="10000">₹10,000/sqft</option>
            <option value="15000">₹15,000/sqft</option>
            <option value="20000">₹20,000/sqft</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Property Type</label>
          <select className="input-field text-xs py-2" value={filters.propertyType} onChange={e => handleChange('propertyType', e.target.value)}>
            <option value="">All</option>
            <option value="Apartment">Apartment</option>
            <option value="Villa">Villa</option>
            <option value="Plot">Plot</option>
            <option value="Commercial">Commercial</option>
            <option value="Luxury">Luxury</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Risk Level</label>
          <select className="input-field text-xs py-2" value={filters.riskLevel} onChange={e => handleChange('riskLevel', e.target.value)}>
            <option value="">All</option>
            <option value="Hot">🔥 Hot</option>
            <option value="Warm">🌤 Warm</option>
            <option value="Stable">✅ Stable</option>
            <option value="Risky">⚠️ Risky</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Min Score</label>
          <select className="input-field text-xs py-2" value={filters.growthScoreMin} onChange={e => handleChange('growthScoreMin', e.target.value)}>
            <option value="">Any</option>
            <option value="50">50+</option>
            <option value="65">65+</option>
            <option value="75">75+</option>
            <option value="85">85+</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Forecast</label>
          <select className="input-field text-xs py-2" value={filters.timeHorizon} onChange={e => handleChange('timeHorizon', e.target.value)}>
            <option value="24">24 Months</option>
            <option value="60">60 Months</option>
          </select>
        </div>
      </div>
    </div>
  );
}
