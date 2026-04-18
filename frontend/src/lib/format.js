export function classNames(...values) {
  return values.filter(Boolean).join(' ');
}

export function formatCompactInr(value) {
  const amount = Number(value || 0);
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(1)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)} L`;
  }
  if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(1)}K`;
  }
  return `₹${amount.toFixed(0)}`;
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export function formatPercent(value) {
  const amount = Number(value);
  if (Number.isNaN(amount)) {
    return '--';
  }
  return `${amount.toFixed(1)}%`;
}

export function classificationClass(classification) {
  switch ((classification || '').toLowerCase()) {
    case 'hot':
      return 'status-pill status-hot';
    case 'warm':
      return 'status-pill status-warm';
    case 'risky':
      return 'status-pill status-risky';
    default:
      return 'status-pill status-stable';
  }
}

export function scoreColor(score) {
  if (score >= 85) return '#cb6b39';
  if (score >= 75) return '#a9831f';
  if (score >= 60) return '#0e8a7b';
  return '#7b5b92';
}
