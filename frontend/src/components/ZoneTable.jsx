import { classificationClass, classNames, formatCompactInr, formatPercent } from '../lib/format';

export default function ZoneTable({ zones, onSelect, selectedZoneId }) {
  return (
    <div className="overflow-auto">
      <table className="zone-table min-w-full">
        <thead>
          <tr>
            <th>Zone</th>
            <th>Buy Price</th>
            <th>Growth</th>
            <th>Yield</th>
            <th>24M</th>
            <th>Risk</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {zones.map((zone) => (
            <tr
              key={zone.id}
              className={classNames(selectedZoneId === zone.id && 'selected')}
              onClick={() => onSelect?.(zone)}
            >
              <td>
                <div>
                  <p className="font-semibold">{zone.area}</p>
                  <p className="text-sm text-[var(--text-secondary)]">{zone.city}</p>
                </div>
              </td>
              <td>{formatCompactInr(zone.buyPrice)}</td>
              <td className="font-semibold">{Number(zone.growthScore).toFixed(1)}</td>
              <td>{formatPercent(zone.rentalYield)}</td>
              <td>{formatPercent(zone.forecast24m)}</td>
              <td>{Number(zone.riskScore).toFixed(1)}</td>
              <td>
                <span className={classificationClass(zone.classification)}>{zone.classification}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
