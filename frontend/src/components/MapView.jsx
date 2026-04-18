import { useMemo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { zones } from '../data/dataset';

function getColor(score) {
  if (score >= 85) return '#ef4444';
  if (score >= 75) return '#f59e0b';
  if (score >= 60) return '#10b981';
  return '#8b5cf6';
}

function getRadius(score) {
  if (score >= 85) return 12;
  if (score >= 75) return 9;
  if (score >= 60) return 7;
  return 5;
}

export default function MapView({ filteredZones, center = [22.5, 78.5], zoom = 5 }) {
  const data = filteredZones || zones;

  return (
    <div className="glass-card overflow-hidden" style={{ height: '100%', minHeight: 500 }}>
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%', borderRadius: 16 }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        {data.map((zone) => (
          <CircleMarker
            key={zone.id}
            center={[zone.lat, zone.lng]}
            radius={getRadius(zone.growthScore)}
            fillColor={getColor(zone.growthScore)}
            fillOpacity={0.7}
            color={getColor(zone.growthScore)}
            weight={1}
            opacity={0.9}
          >
            <Popup>
              <div style={{ minWidth: 220, fontFamily: 'Inter, sans-serif' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#f0f2f8' }}>{zone.area}</h3>
                  <span style={{
                    padding: '2px 8px', borderRadius: 999, fontSize: 10, fontWeight: 600,
                    background: zone.classification === 'Hot' ? 'rgba(239,68,68,0.2)' : zone.classification === 'Warm' ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)',
                    color: zone.classification === 'Hot' ? '#f87171' : zone.classification === 'Warm' ? '#fbbf24' : '#34d399'
                  }}>{zone.classification}</span>
                </div>
                <p style={{ margin: '0 0 6px', fontSize: 11, color: '#8b92a8' }}>{zone.city} • {zone.propertyType}</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                  <div style={{ background: '#111827', padding: '6px 8px', borderRadius: 8 }}>
                    <p style={{ margin: 0, fontSize: 9, color: '#8b92a8' }}>Price</p>
                    <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#f0f2f8' }}>₹{zone.buyPrice}/sqft</p>
                  </div>
                  <div style={{ background: '#111827', padding: '6px 8px', borderRadius: 8 }}>
                    <p style={{ margin: 0, fontSize: 9, color: '#8b92a8' }}>Rent</p>
                    <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#f0f2f8' }}>₹{zone.rentPrice}</p>
                  </div>
                  <div style={{ background: '#111827', padding: '6px 8px', borderRadius: 8 }}>
                    <p style={{ margin: 0, fontSize: 9, color: '#8b92a8' }}>Growth Score</p>
                    <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: zone.growthScore >= 80 ? '#f87171' : '#fbbf24' }}>{zone.growthScore}/100</p>
                  </div>
                  <div style={{ background: '#111827', padding: '6px 8px', borderRadius: 8 }}>
                    <p style={{ margin: 0, fontSize: 9, color: '#8b92a8' }}>24M Forecast</p>
                    <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#34d399' }}>+{zone.forecast24}%</p>
                  </div>
                </div>
                {zone.infraProjects?.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <p style={{ margin: '0 0 4px', fontSize: 9, color: '#8b92a8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Infrastructure</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {zone.infraProjects.slice(0, 3).map((p, i) => (
                        <span key={i} style={{ padding: '2px 6px', borderRadius: 4, fontSize: 9, background: 'rgba(16,185,129,0.1)', color: '#34d399' }}>{p}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
