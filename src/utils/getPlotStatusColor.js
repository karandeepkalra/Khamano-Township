export const PLOT_STATUS = {
  AVAILABLE: 'Available',
  SOLD: 'Sold',
  BOOKED: 'Booked',
  ON_HOLD: 'On Hold',
};

export const VALID_PLOT_STATUSES = [
  PLOT_STATUS.AVAILABLE,
  PLOT_STATUS.SOLD,
  PLOT_STATUS.BOOKED,
  PLOT_STATUS.ON_HOLD,
];

const STATUS_STYLE_MAP = {
  [PLOT_STATUS.AVAILABLE]: {
    label: 'Available',
    color: '#22c55e',
    fill: 'rgba(34, 197, 94, 0.34)',
    hoverFill: 'rgba(34, 197, 94, 0.56)',
    stroke: '#16a34a',
    badgeBg: 'rgba(34, 197, 94, 0.16)',
    badgeText: '#4ade80',
  },
  [PLOT_STATUS.SOLD]: {
    label: 'Sold',
    color: '#ef4444',
    fill: 'rgba(239, 68, 68, 0.38)',
    hoverFill: 'rgba(239, 68, 68, 0.6)',
    stroke: '#dc2626',
    badgeBg: 'rgba(239, 68, 68, 0.16)',
    badgeText: '#f87171',
  },
  [PLOT_STATUS.BOOKED]: {
    label: 'Booked',
    color: '#eab308',
    fill: 'rgba(234, 179, 8, 0.38)',
    hoverFill: 'rgba(234, 179, 8, 0.6)',
    stroke: '#ca8a04',
    badgeBg: 'rgba(234, 179, 8, 0.16)',
    badgeText: '#facc15',
  },
  [PLOT_STATUS.ON_HOLD]: {
    label: 'On Hold',
    color: '#64748b',
    fill: 'rgba(100, 116, 139, 0.42)',
    hoverFill: 'rgba(100, 116, 139, 0.64)',
    stroke: '#475569',
    badgeBg: 'rgba(100, 116, 139, 0.2)',
    badgeText: '#cbd5e1',
  },
};

const UNKNOWN_STATUS_STYLE = {
  label: 'Unavailable',
  color: '#475569',
  fill: 'rgba(71, 85, 105, 0.28)',
  hoverFill: 'rgba(71, 85, 105, 0.48)',
  stroke: '#334155',
  badgeBg: 'rgba(71, 85, 105, 0.2)',
  badgeText: '#94a3b8',
};

/**
 * Normalizes a raw status string to one of the canonical plot statuses.
 * @param {string} rawStatus
 * @returns {string}
 */
export function normalizePlotStatus(rawStatus) {
  const clean = String(rawStatus || '').trim().toLowerCase();
  if (clean === 'available') return PLOT_STATUS.AVAILABLE;
  if (clean === 'sold') return PLOT_STATUS.SOLD;
  if (clean === 'booked') return PLOT_STATUS.BOOKED;
  if (clean === 'on hold' || clean === 'on_hold' || clean === 'hold') {
    return PLOT_STATUS.ON_HOLD;
  }
  return '';
}

/**
 * Returns the visual styling tokens for a given plot status.
 * @param {string} status
 */
export function getPlotStatusColor(status) {
  const normalized = normalizePlotStatus(status);
  return STATUS_STYLE_MAP[normalized] || UNKNOWN_STATUS_STYLE;
}
