import { Fragment, useEffect, useMemo } from 'react';
import { Circle, CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';
import { formatCompactInr, formatPercent, scoreColor } from '../lib/format';

function MapViewport({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom, { animate: true });
  }, [map, center, zoom]);
  return null;
}

function toCenter(zones) {
  if (!zones.length) {
    return [22.5937, 78.9629];
  }
  const lat = zones.reduce((total, zone) => total + Number(zone.latitude), 0) / zones.length;
  const lng = zones.reduce((total, zone) => total + Number(zone.longitude), 0) / zones.length;
  return [lat, lng];
}

export default function ZoneMap({ zones, selectedZoneId, onSelect }) {
  const center = useMemo(() => toCenter(zones), [zones]);
  const zoom = zones.length > 0 && new Set(zones.map((zone) => zone.city)).size === 1 ? 11 : 5;

  return (
    <div className="h-[560px] overflow-hidden rounded-[28px]">
      <MapContainer center={center} zoom={zoom} scrollWheelZoom className="h-full w-full">
        <MapViewport center={center} zoom={zoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {zones.map((zone) => {
          const color = scoreColor(Number(zone.growthScore));
          const selected = selectedZoneId === zone.id;
          return (
            <Fragment key={zone.id}>
              <Circle
                center={[Number(zone.latitude), Number(zone.longitude)]}
                radius={Math.max(200, Number(zone.growthScore) * 22)}
                pathOptions={{
                  color: 'transparent',
                  fillColor: color,
                  fillOpacity: selected ? 0.28 : 0.16,
                }}
              />
              <CircleMarker
                center={[Number(zone.latitude), Number(zone.longitude)]}
                radius={selected ? 11 : 8}
                pathOptions={{
                  color: '#fffaf3',
                  weight: 2,
                  fillColor: color,
                  fillOpacity: 0.95,
                }}
                eventHandlers={{
                  click: () => onSelect?.(zone),
                }}
              >
                <Popup>
                  <div className="space-y-2 min-w-[220px]">
                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-[#c6d0d5]">{zone.city}</p>
                      <h3 className="font-bold text-lg">{zone.area}</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-[#c6d0d5]">Growth score</p>
                        <p className="font-semibold">{Number(zone.growthScore).toFixed(1)}/100</p>
                      </div>
                      <div>
                        <p className="text-[#c6d0d5]">Risk score</p>
                        <p className="font-semibold">{Number(zone.riskScore).toFixed(1)}/100</p>
                      </div>
                      <div>
                        <p className="text-[#c6d0d5]">Buy price</p>
                        <p className="font-semibold">{formatCompactInr(zone.buyPrice)}</p>
                      </div>
                      <div>
                        <p className="text-[#c6d0d5]">24M forecast</p>
                        <p className="font-semibold">{formatPercent(zone.forecast24m)}</p>
                      </div>
                    </div>
                    <p className="text-sm text-[#d7dfdf]">{zone.insight}</p>
                  </div>
                </Popup>
              </CircleMarker>
            </Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
}
