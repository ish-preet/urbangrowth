import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Building2, Filter, LineChart } from 'lucide-react';
import LoadingState from '../components/LoadingState';
import Panel from '../components/Panel';
import ZoneTable from '../components/ZoneTable';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { classificationClass, formatCompactInr, formatPercent } from '../lib/format';

function buildQuery(filters) {
  const params = new URLSearchParams();
  if (filters.city) params.set('city', filters.city);
  if (filters.classification) params.set('classification', filters.classification);
  if (filters.propertyType) params.set('propertyType', filters.propertyType);
  if (filters.minGrowthScore) params.set('minGrowthScore', filters.minGrowthScore);
  if (filters.maxBuyPrice) params.set('maxBuyPrice', filters.maxBuyPrice);
  if (filters.search) params.set('search', filters.search);
  const queryString = params.toString();
  return queryString ? `?${queryString}` : '';
}

export default function ZonesPage() {
  const { token } = useAuth();
  const [cities, setCities] = useState([]);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedZone, setSelectedZone] = useState(null);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [filters, setFilters] = useState({
    city: '',
    classification: '',
    propertyType: '',
    minGrowthScore: '',
    maxBuyPrice: '',
    search: '',
  });
  const deferredSearch = useDeferredValue(filters.search);

  useEffect(() => {
    apiFetch('/api/zones/cities', { token }).then((response) => setCities(response.cities || []));
  }, [token]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const query = buildQuery({ ...filters, search: deferredSearch });
    apiFetch(`/api/zones${query}`, { token })
      .then((response) => {
        if (!active) return;
        setZones(response);
        if (response.length && (!selectedZone || !response.some((zone) => zone.id === selectedZone.id))) {
          setSelectedZone(response[0]);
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
  }, [deferredSearch, filters.city, filters.classification, filters.maxBuyPrice, filters.minGrowthScore, filters.propertyType, token]);

  useEffect(() => {
    if (!selectedZone?.id) {
      setSelectedDetail(null);
      return;
    }
    let active = true;
    apiFetch(`/api/zones/${selectedZone.id}`, { token }).then((response) => {
      if (active) {
        setSelectedDetail(response);
      }
    });
    return () => {
      active = false;
    };
  }, [selectedZone?.id, token]);

  const averages = useMemo(() => {
    if (!zones.length) {
      return { growth: 0, price: 0, yield: 0 };
    }
    const total = zones.reduce((accumulator, zone) => ({
      growth: accumulator.growth + Number(zone.growthScore),
      price: accumulator.price + Number(zone.buyPrice),
      yield: accumulator.yield + Number(zone.rentalYield),
    }), { growth: 0, price: 0, yield: 0 });

    return {
      growth: total.growth / zones.length,
      price: total.price / zones.length,
      yield: total.yield / zones.length,
    };
  }, [zones]);

  if (loading) {
    return <LoadingState label="Loading zone explorer" />;
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-5">
        <Panel>
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Zone explorer</p>
              <h2 className="mt-2 text-2xl font-bold">Filter and compare investable submarkets</h2>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(14,138,123,0.1)] text-[var(--accent-teal)]">
              <Filter size={18} />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <select className="field-select" value={filters.city} onChange={(event) => setFilters((current) => ({ ...current, city: event.target.value }))}>
              <option value="">All cities</option>
              {cities.map((city) => <option key={city} value={city}>{city}</option>)}
            </select>
            <select className="field-select" value={filters.classification} onChange={(event) => setFilters((current) => ({ ...current, classification: event.target.value }))}>
              <option value="">All classifications</option>
              <option value="Hot">Hot</option>
              <option value="Warm">Warm</option>
              <option value="Stable">Stable</option>
              <option value="Risky">Risky</option>
            </select>
            <select className="field-select" value={filters.propertyType} onChange={(event) => setFilters((current) => ({ ...current, propertyType: event.target.value }))}>
              <option value="">All property types</option>
              <option value="Apartment">Apartment</option>
              <option value="Plot">Plot</option>
              <option value="Villa">Villa</option>
              <option value="Commercial">Commercial</option>
              <option value="Luxury">Luxury</option>
            </select>
            <input className="field" placeholder="Min growth score" value={filters.minGrowthScore} onChange={(event) => setFilters((current) => ({ ...current, minGrowthScore: event.target.value }))} />
            <input className="field" placeholder="Max buy price per sqft" value={filters.maxBuyPrice} onChange={(event) => setFilters((current) => ({ ...current, maxBuyPrice: event.target.value }))} />
            <input className="field" placeholder="Search area or city" value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} />
          </div>
        </Panel>

        <div className="grid gap-4 md:grid-cols-3">
          <Panel className="p-5">
            <p className="eyebrow">Average growth</p>
            <p className="mt-3 text-3xl font-bold">{averages.growth.toFixed(1)}</p>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">Across current filtered zones</p>
          </Panel>
          <Panel className="p-5">
            <p className="eyebrow">Average price</p>
            <p className="mt-3 text-3xl font-bold">{formatCompactInr(averages.price)}</p>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">Indicative buy price per sqft</p>
          </Panel>
          <Panel className="p-5">
            <p className="eyebrow">Average yield</p>
            <p className="mt-3 text-3xl font-bold">{formatPercent(averages.yield)}</p>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">Rental efficiency snapshot</p>
          </Panel>
        </div>

        <Panel>
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Universe table</p>
              <h3 className="mt-2 text-xl font-bold">{zones.length} zones matched</h3>
            </div>
            <div className="rounded-full border border-[var(--line)] bg-white/65 px-4 py-2 text-sm text-[var(--text-secondary)]">
              Click a row to inspect current prediction history
            </div>
          </div>
          <ZoneTable zones={zones} selectedZoneId={selectedZone?.id} onSelect={setSelectedZone} />
        </Panel>
      </div>

      <div className="space-y-5">
        {selectedDetail ? (
          <>
            <Panel>
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <p className="eyebrow">Selected zone</p>
                  <h2 className="mt-2 text-2xl font-bold">{selectedDetail.zone.area}</h2>
                  <p className="text-sm text-[var(--text-secondary)]">{selectedDetail.zone.city}</p>
                </div>
                <span className={classificationClass(selectedDetail.zone.classification)}>{selectedDetail.zone.classification}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-[20px] border border-[var(--line)] bg-white/55 p-4">
                  <p className="text-[var(--text-secondary)]">Growth score</p>
                  <p className="mt-2 font-bold">{Number(selectedDetail.zone.growthScore).toFixed(1)}</p>
                </div>
                <div className="rounded-[20px] border border-[var(--line)] bg-white/55 p-4">
                  <p className="text-[var(--text-secondary)]">Risk score</p>
                  <p className="mt-2 font-bold">{Number(selectedDetail.zone.riskScore).toFixed(1)}</p>
                </div>
                <div className="rounded-[20px] border border-[var(--line)] bg-white/55 p-4">
                  <p className="text-[var(--text-secondary)]">Price trend 12M</p>
                  <p className="mt-2 font-bold">{formatPercent(selectedDetail.zone.priceTrend12m)}</p>
                </div>
                <div className="rounded-[20px] border border-[var(--line)] bg-white/55 p-4">
                  <p className="text-[var(--text-secondary)]">Infra score</p>
                  <p className="mt-2 font-bold">{Number(selectedDetail.zone.infraScore).toFixed(1)}</p>
                </div>
              </div>
              <p className="mt-5 text-sm leading-6 text-[var(--text-secondary)]">{selectedDetail.zone.insight}</p>
            </Panel>

            <Panel>
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <p className="eyebrow">Impacting projects</p>
                  <h3 className="mt-2 text-xl font-bold">Infrastructure catalysts</h3>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(203,107,57,0.1)] text-[var(--accent-rust)]">
                  <Building2 size={18} />
                </div>
              </div>
              <div className="space-y-3">
                {selectedDetail.impactingProjects.map((project) => (
                  <div key={`${project.city}-${project.name}`} className="rounded-[22px] border border-[var(--line)] bg-white/55 p-4">
                    <p className="font-bold">{project.name}</p>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{project.type} • {project.status}</p>
                    <p className="mt-3 text-sm leading-6">{project.description}</p>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel>
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <p className="eyebrow">Prediction history</p>
                  <h3 className="mt-2 text-xl font-bold">Recent model outputs</h3>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(48,87,122,0.12)] text-[#30577a]">
                  <LineChart size={18} />
                </div>
              </div>
              <div className="space-y-3">
                {selectedDetail.predictionHistory.map((prediction) => (
                  <div key={`${prediction.modelVersion}-${prediction.predictedAt}`} className="rounded-[22px] border border-[var(--line)] bg-white/55 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold">{prediction.modelVersion}</p>
                        <p className="text-sm text-[var(--text-secondary)]">{new Date(prediction.predictedAt).toLocaleString()}</p>
                      </div>
                      <span className={classificationClass(prediction.classification)}>{prediction.classification}</span>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <p className="text-[var(--text-secondary)]">Growth</p>
                        <p className="font-semibold">{Number(prediction.growthScore).toFixed(1)}</p>
                      </div>
                      <div>
                        <p className="text-[var(--text-secondary)]">Risk</p>
                        <p className="font-semibold">{Number(prediction.riskScore).toFixed(1)}</p>
                      </div>
                      <div>
                        <p className="text-[var(--text-secondary)]">Confidence</p>
                        <p className="font-semibold">{formatPercent(prediction.confidence * 100)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          </>
        ) : (
          <Panel>
            <p className="eyebrow">Zone detail</p>
            <h2 className="mt-2 text-2xl font-bold">Select a zone from the table</h2>
            <p className="mt-4 text-sm leading-6 text-[var(--text-secondary)]">
              We’ll show the latest prediction history plus the infrastructure projects most likely to shape that micro-market.
            </p>
          </Panel>
        )}
      </div>
    </div>
  );
}
