import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Filter, Layers3, MapPinned } from 'lucide-react';
import LoadingState from '../components/LoadingState';
import Panel from '../components/Panel';
import ZoneMap from '../components/ZoneMap';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { classificationClass, formatCompactInr, formatPercent, scoreColor } from '../lib/format';

export default function MapPage() {
  const { token } = useAuth();
  const [zones, setZones] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ city: '', classification: '', search: '' });
  const [selectedZone, setSelectedZone] = useState(null);
  const deferredSearch = useDeferredValue(filters.search);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      apiFetch(`/api/zones${filters.city ? `?city=${encodeURIComponent(filters.city)}` : ''}${filters.classification ? `${filters.city ? '&' : '?'}classification=${encodeURIComponent(filters.classification)}` : ''}`, { token }),
      apiFetch('/api/zones/cities', { token }),
    ])
      .then(([zoneData, cityData]) => {
        if (!active) return;
        setZones(zoneData);
        setCities(cityData.cities || []);
        if (zoneData.length && !selectedZone) {
          setSelectedZone(zoneData[0]);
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
  }, [filters.city, filters.classification, token]);

  const filteredZones = useMemo(() => {
    if (!deferredSearch) return zones;
    const needle = deferredSearch.toLowerCase();
    return zones.filter((zone) =>
      zone.area.toLowerCase().includes(needle) || zone.city.toLowerCase().includes(needle),
    );
  }, [deferredSearch, zones]);

  const legend = [
    { label: 'Hot', color: scoreColor(88) },
    { label: 'Warm', color: scoreColor(78) },
    { label: 'Stable', color: scoreColor(63) },
    { label: 'Risky', color: scoreColor(45) },
  ];

  if (loading) {
    return <LoadingState label="Loading map intelligence" />;
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[0.38fr_0.62fr]">
      <div className="space-y-5">
        <Panel>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="eyebrow">Heatmap controls</p>
              <h2 className="mt-2 text-2xl font-bold">Spatial filters</h2>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(14,138,123,0.1)] text-[var(--accent-teal)]">
              <Filter size={18} />
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[var(--text-secondary)]">City</label>
              <select className="field-select" value={filters.city} onChange={(event) => setFilters((current) => ({ ...current, city: event.target.value }))}>
                <option value="">All cities</option>
                {cities.map((city) => <option key={city} value={city}>{city}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[var(--text-secondary)]">Classification</label>
              <select className="field-select" value={filters.classification} onChange={(event) => setFilters((current) => ({ ...current, classification: event.target.value }))}>
                <option value="">All classifications</option>
                <option value="Hot">Hot</option>
                <option value="Warm">Warm</option>
                <option value="Stable">Stable</option>
                <option value="Risky">Risky</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[var(--text-secondary)]">Search</label>
              <input
                className="field"
                value={filters.search}
                onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
                placeholder="Search area or city"
              />
            </div>
          </div>
        </Panel>

        <Panel>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="eyebrow">Heat legend</p>
              <h3 className="mt-2 text-xl font-bold">Growth intensity by area</h3>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(203,107,57,0.1)] text-[var(--accent-rust)]">
              <Layers3 size={18} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {legend.map((item) => (
              <div key={item.label} className="rounded-[22px] border border-[var(--line)] bg-white/55 p-4">
                <div className="flex items-center gap-3">
                  <span className="map-legend-dot" style={{ background: item.color }} />
                  <div>
                    <p className="font-semibold">{item.label}</p>
                    <p className="text-sm text-[var(--text-secondary)]">{item.label === 'Hot' ? '85+ growth score' : item.label === 'Warm' ? '75-84 growth score' : item.label === 'Stable' ? '60-74 growth score' : 'Below 60 growth score'}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        {selectedZone ? (
          <Panel>
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Selected hotspot</p>
                <h3 className="mt-2 text-xl font-bold">{selectedZone.area}</h3>
                <p className="text-sm text-[var(--text-secondary)]">{selectedZone.city}</p>
              </div>
              <span className={classificationClass(selectedZone.classification)}>{selectedZone.classification}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-[20px] border border-[var(--line)] bg-white/55 p-4">
                <p className="text-[var(--text-secondary)]">Buy price</p>
                <p className="mt-2 font-bold">{formatCompactInr(selectedZone.buyPrice)}</p>
              </div>
              <div className="rounded-[20px] border border-[var(--line)] bg-white/55 p-4">
                <p className="text-[var(--text-secondary)]">24M forecast</p>
                <p className="mt-2 font-bold">{formatPercent(selectedZone.forecast24m)}</p>
              </div>
              <div className="rounded-[20px] border border-[var(--line)] bg-white/55 p-4">
                <p className="text-[var(--text-secondary)]">Rental yield</p>
                <p className="mt-2 font-bold">{formatPercent(selectedZone.rentalYield)}</p>
              </div>
              <div className="rounded-[20px] border border-[var(--line)] bg-white/55 p-4">
                <p className="text-[var(--text-secondary)]">Risk score</p>
                <p className="mt-2 font-bold">{Number(selectedZone.riskScore).toFixed(1)}</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-[var(--text-secondary)]">{selectedZone.insight}</p>
          </Panel>
        ) : null}
      </div>

      <div className="space-y-5">
        <Panel className="overflow-hidden">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Map intelligence</p>
              <h2 className="mt-2 text-2xl font-bold">Zone heatmap and popups</h2>
            </div>
            <div className="rounded-full border border-[var(--line)] bg-white/65 px-4 py-2 text-sm text-[var(--text-secondary)]">
              {filteredZones.length} visible zones
            </div>
          </div>
          <ZoneMap zones={filteredZones} selectedZoneId={selectedZone?.id} onSelect={setSelectedZone} />
        </Panel>

        <Panel>
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Quick shortlist</p>
              <h3 className="mt-2 text-xl font-bold">Visible market hotspots</h3>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(48,87,122,0.12)] text-[#30577a]">
              <MapPinned size={18} />
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {filteredZones.slice(0, 8).map((zone) => (
              <button
                key={zone.id}
                type="button"
                className="rounded-[22px] border border-[var(--line)] bg-white/55 p-4 text-left"
                onClick={() => setSelectedZone(zone)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold">{zone.area}</p>
                    <p className="text-sm text-[var(--text-secondary)]">{zone.city}</p>
                  </div>
                  <span className={classificationClass(zone.classification)}>{zone.classification}</span>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 text-sm">
                  <span>Score <strong>{Number(zone.growthScore).toFixed(1)}</strong></span>
                  <span>{formatPercent(zone.forecast24m)} in 24M</span>
                </div>
              </button>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
