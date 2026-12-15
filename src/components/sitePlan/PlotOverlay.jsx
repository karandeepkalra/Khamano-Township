import { SITE_PLAN_DIMENSIONS } from '../../data/plotCoordinates';

export function PlotOverlay({
  plots = [],
  selectedPlotId = null,
  onSelectPlot,
}) {
  return (
    <svg
      className="site-plan-svg"
      viewBox={`0 0 ${SITE_PLAN_DIMENSIONS.width} ${SITE_PLAN_DIMENSIONS.height}`}
      preserveAspectRatio="xMidYMid meet"
      aria-label="Interactive Township Plot Map"
    >
      {plots.map((plot) => {
        const isSelected = selectedPlotId === plot.plotId;
        const { fill, stroke } = plot.style;
        return (
          <polygon
            key={plot.plotId}
            points={plot.points}
            data-plot-id={plot.plotId}
            data-status={plot.status}
            className={`site-plan-polygon${isSelected ? ' is-selected' : ''}`}
            style={{
              '--plot-fill': fill,
              '--plot-hover-fill': plot.style.hoverFill,
              '--plot-stroke': stroke,
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (onSelectPlot) onSelectPlot(plot);
            }}
          >
            <title>{`${plot.plotId} • Block ${plot.block} • Plot ${plot.plotNumber} (${plot.status})`}</title>
          </polygon>
        );
      })}
    </svg>
  );
}
