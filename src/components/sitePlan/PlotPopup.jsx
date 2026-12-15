import { getPlotStatusColor } from '../../utils/getPlotStatusColor';

export function PlotPopup({
  plot,
  isLoading = false,
  error = null,
  onClose,
}) {
  if (!plot) return null;

  const statusStyle = getPlotStatusColor(plot.status);

  return (
    <div className="site-plan-popup" role="dialog" aria-label={`Plot ${plot.plotId} details`}>
      <div className="site-plan-popup-header">
        <div>
          <span className="site-plan-popup-eyebrow">Plot Details</span>
          <h3>{plot.plotId}</h3>
        </div>
        <button
          type="button"
          className="site-plan-popup-close"
          onClick={onClose}
          aria-label="Close plot details"
        >
          ✕
        </button>
      </div>

      <div className="site-plan-popup-grid">
        <div className="site-plan-popup-field">
          <span className="label">Block</span>
          <span className="value">{plot.block}</span>
        </div>
        <div className="site-plan-popup-field">
          <span className="label">Plot Number</span>
          <span className="value">{plot.plotNumber}</span>
        </div>
        <div className="site-plan-popup-field">
          <span className="label">Plot ID</span>
          <span className="value">{plot.plotId}</span>
        </div>
        <div className="site-plan-popup-field">
          <span className="label">Status</span>
          <span
            className="site-plan-status-badge"
            style={{
              backgroundColor: statusStyle.badgeBg,
              color: statusStyle.badgeText,
              borderColor: statusStyle.stroke,
            }}
          >
            <span
              className="dot"
              style={{ backgroundColor: statusStyle.color }}
              aria-hidden="true"
            />
            {isLoading ? 'Checking...' : plot.status}
          </span>
        </div>
      </div>

      {plot.recordMissing && !isLoading && (
        <p className="site-plan-popup-note">
          This plot has not been added to the Google Sheet inventory yet.
        </p>
      )}

      {plot.needsVerification && (
        <p className="site-plan-popup-note">
          Flagged for manual boundary/number verification on the site plan.
        </p>
      )}

      {error && <p className="site-plan-popup-error">{error}</p>}
    </div>
  );
}
