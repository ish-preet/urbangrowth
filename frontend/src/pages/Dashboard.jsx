import { useMemo } from 'react';
import StatCards from '../components/StatCards';
import FilterPanel from '../components/FilterPanel';
import { PriceTrendChart, RentVsBuyChart, GrowthComparisonChart, MonthlyAppreciationChart } from '../components/Charts';
import ZoneTable from '../components/ZoneTable';
import MapView from '../components/MapView';
import { zones, getTopGrowthZones } from '../data/dataset';

function applyFilters(data, filters) {
  return data.filter(z => {
    if (filters.city && z.city !== filters.city) return false;
    if (filters.budgetMin && z.buyPrice < Number(filters.budgetMin)) return false;
    if (filters.budgetMax && z.buyPrice > Number(filters.budgetMax)) return false;
    if (filters.propertyType && z.propertyType !== filters.propertyType) return false;
    if (filters.riskLevel && z.classification !== filters.riskLevel) return false;
    if (filters.growthScoreMin && z.growthScore < Number(filters.growthScoreMin)) return false;
    return true;
  });
}

export default function Dashboard({ filters, setFilters }) {
  const filtered = useMemo(() => applyFilters(zones, filters), [filters]);
  const topGrowth = useMemo(() => getTopGrowthZones(10), []);

  return (
    <div className="space-y-5">
      {/* Stat Cards */}
      <StatCards />

      {/* Filters */}
      <FilterPanel filters={filters} setFilters={setFilters} />

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <PriceTrendChart />
        <RentVsBuyChart />
      </div>

      {/* Map */}
      <div style={{ height: 500 }}>
        <MapView filteredZones={filtered} />
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <GrowthComparisonChart data={topGrowth} />
        <MonthlyAppreciationChart />
      </div>

      {/* Table */}
      <ZoneTable data={filtered} title={`All Zones ${filters.city ? `— ${filters.city}` : ''}`} />
    </div>
  );
}
