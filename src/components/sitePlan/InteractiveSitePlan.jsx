import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { SITE_PLAN_DIMENSIONS, PLOT_COORDINATES } from '../../data/plotCoordinates';
import { logPlotClick } from '../../services/sheetsService';
import './InteractiveSitePlan.css';

export function InteractiveSitePlan() {
  const navigate = useNavigate();
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [selectedPlot, setSelectedPlot] = useState(null);
  const [pinPos, setPinPos] = useState(null);
  const [logStatus, setLogStatus] = useState('');
  const dragRef = useRef({ dragging: false, startX: 0, startY: 0 });
  const svgRef = useRef(null);

  const handleWheel = (e) => {
    const delta = e.deltaY < 0 ? 0.15 : -0.15;
    setScale((prev) => Math.min(Math.max(prev + delta, 0.6), 4));
  };

  const handlePointerDown = (e) => {
    if (e.target.tagName === 'polygon') return;
    dragRef.current = {
      dragging: true,
      startX: e.clientX - offset.x,
      startY: e.clientY - offset.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.dragging) return;
    setOffset({
      x: e.clientX - dragRef.current.startX,
      y: e.clientY - dragRef.current.startY,
    });
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  const handlePlotClick = async (plot, e) => {
    if (svgRef.current) {
      const pt = svgRef.current.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const svgPt = pt.matrixTransform(svgRef.current.getScreenCTM().inverse());
      setPinPos({ x: svgPt.x, y: svgPt.y });
    }
    setSelectedPlot(plot);
    setLogStatus('Logging to Google Sheets...');
    try {
      const res = await logPlotClick(plot);
      setLogStatus(
        res.status === 'unconfigured'
          ? 'Ready (configure VITE_SHEETS_WEBHOOK_URL)'
          : 'Logged to Google Sheets ✓'
      );
    } catch {
      setLogStatus('Failed to log click');
    }
  };

  return (
    <div
      className="site-plan-page"
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <div className="site-plan-controls">
        <button type="button" className="site-plan-btn" onClick={() => navigate('/map')}>
          ← Back to Map
        </button>
        <button type="button" className="site-plan-btn" onClick={() => setScale((s) => Math.min(s + 0.3, 4))}>
          +
        </button>
        <button type="button" className="site-plan-btn" onClick={() => setScale((s) => Math.max(s - 0.3, 0.6))}>
          −
        </button>
        <button
          type="button"
          className="site-plan-btn"
          onClick={() => {
            setScale(1);
            setOffset({ x: 0, y: 0 });
          }}
        >
          Reset
        </button>
      </div>

      <div
        className="site-plan-stage"
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
        }}
      >
        <img src="/Site Plan Full.png" alt="Site Plan" className="site-plan-img" />
        <svg
          ref={svgRef}
          className="site-plan-svg"
          viewBox={`0 0 ${SITE_PLAN_DIMENSIONS.width} ${SITE_PLAN_DIMENSIONS.height}`}
          preserveAspectRatio="xMidYMid meet"
        >
          {PLOT_COORDINATES.map((plot) => (
            <polygon
              key={plot.id}
              points={plot.points}
              className={`plot-polygon${selectedPlot?.id === plot.id ? ' selected' : ''}`}
              onClick={(e) => handlePlotClick(plot, e)}
            >
              <title>{`Block ${plot.block} - Plot ${plot.plotNumber}`}</title>
            </polygon>
          ))}
          {pinPos && (
            <g transform={`translate(${pinPos.x}, ${pinPos.y})`} pointerEvents="none">
              <circle cx="0" cy="0" r="95" fill="rgba(239, 68, 68, 0.28)" />
              <circle cx="0" cy="0" r="55" fill="#ef4444" stroke="#ffffff" strokeWidth="18" />
            </g>
          )}
        </svg>
      </div>

      {selectedPlot && (
        <div className="plot-info-popup">
          <div style={{ fontSize: '0.75rem', color: '#38bdf8', fontWeight: 700 }}>
            PLOT SELECTED
          </div>
          <div style={{ fontSize: '1.125rem', fontWeight: 700, margin: '0.25rem 0' }}>
            Block {selectedPlot.block} — Plot {selectedPlot.plotNumber}
          </div>
          <div style={{ fontSize: '0.8125rem', color: '#94a3b8' }}>
            ID: {selectedPlot.id}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginTop: '0.5rem' }}>
            {logStatus}
          </div>
        </div>
      )}
    </div>
  );
}
