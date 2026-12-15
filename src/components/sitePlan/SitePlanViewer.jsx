import { useState, useRef } from 'react';
import { usePlotInventory } from '../../hooks/usePlotInventory';
import { usePlotSelection } from '../../hooks/usePlotSelection';
import { usePlotStatus } from '../../hooks/usePlotStatus';
import { PlotOverlay } from './PlotOverlay';
import { PlotPopup } from './PlotPopup';
import { PlotStatusLegend } from './PlotStatusLegend';
import './SitePlanViewer.css';

export function SitePlanViewer({ onClose }) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const {
    inventoryById,
    loading,
    error,
    lastSyncedAt,
    refresh,
    upsertPlotRecord,
  } = usePlotInventory({ enabled: true });

  const { plotsWithStatus, counts } = usePlotStatus(inventoryById);

  const {
    selectedPlot,
    isLoadingPlot,
    plotError,
    selectPlot,
    clearSelection,
  } = usePlotSelection({
    inventoryById,
    onRecordSynced: upsertPlotRecord,
  });

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.15 : -0.15;
    setScale((prev) => Math.min(4, Math.max(0.7, Number((prev + delta).toFixed(2)))));
  };

  const handlePointerDown = (e) => {
    if (e.target.tagName.toLowerCase() === 'polygon') return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    setOffset({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleResetView = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div className="site-plan-modal-backdrop" role="dialog" aria-label="Interactive Site Plan">
      <header className="site-plan-topbar">
        <div className="site-plan-title-group">
          <h2>Khamano Township • Master Site Plan</h2>
          <span className="site-plan-sync-meta">
            {loading
              ? 'Syncing inventory from Google Sheets...'
              : lastSyncedAt
                ? `Synced at ${new Date(lastSyncedAt).toLocaleTimeString()}`
                : 'Master Inventory'}
          </span>
        </div>

        <PlotStatusLegend counts={counts} />

        <div className="site-plan-controls">
          <button
            type="button"
            className="site-plan-btn"
            onClick={() => setScale((s) => Math.min(4, Number((s + 0.3).toFixed(2))))}
            aria-label="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            className="site-plan-btn"
            onClick={() => setScale((s) => Math.max(0.7, Number((s - 0.3).toFixed(2))))}
            aria-label="Zoom out"
          >
            −
          </button>
          <button type="button" className="site-plan-btn" onClick={handleResetView}>
            Reset
          </button>
          <button
            type="button"
            className="site-plan-btn"
            onClick={refresh}
            disabled={loading}
          >
            {loading ? 'Syncing...' : 'Refresh'}
          </button>
          {onClose && (
            <button
              type="button"
              className="site-plan-btn site-plan-btn-close"
              onClick={onClose}
            >
              Close
            </button>
          )}
        </div>
      </header>

      {error && (
        <div className="site-plan-banner-error" role="alert">
          <span>Google Sheets sync error: {error}</span>
          <button type="button" className="site-plan-btn" onClick={refresh}>
            Retry
          </button>
        </div>
      )}

      <div
        className="site-plan-stage"
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <div
          className="site-plan-canvas"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
          }}
        >
          <img
            src="/Site Plan Full.png"
            alt="Khamano Township Site Plan"
            className="site-plan-img"
          />
          <PlotOverlay
            plots={plotsWithStatus}
            selectedPlotId={selectedPlot?.plotId}
            onSelectPlot={selectPlot}
          />
        </div>

        <PlotPopup
          plot={selectedPlot}
          isLoading={isLoadingPlot}
          error={plotError}
          onClose={clearSelection}
        />
      </div>
    </div>
  );
}
