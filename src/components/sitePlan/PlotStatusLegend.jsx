import { VALID_PLOT_STATUSES, getPlotStatusColor } from '../../utils/getPlotStatusColor';

export function PlotStatusLegend({ counts = {} }) {
  return (
    <div className="site-plan-legend" role="list" aria-label="Plot Status Legend">
      {VALID_PLOT_STATUSES.map((status) => {
        const style = getPlotStatusColor(status);
        const count = counts[status] ?? 0;
        return (
          <div key={status} className="site-plan-legend-item" role="listitem">
            <span
              className="site-plan-legend-dot"
              style={{ backgroundColor: style.color }}
              aria-hidden="true"
            />
            <span className="site-plan-legend-label">{status}</span>
            <span className="site-plan-legend-count">{count}</span>
          </div>
        );
      })}
    </div>
  );
}
