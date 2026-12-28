import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { formatTravelTime } from '../../utils/formatTravelTime';
import './FloatingControls.css';

const DOWNLOAD_OPTIONS = ['BROCHURE', 'WALKTHROUGH', 'LOCATION VIDEO', 'SPECIFICATION'];

export function FloatingControls({
  onOpenGallery,
  isAudioPlaying = false,
  onToggleAudio,
  bearing = 0,
  onResetNorth,
  selectedPlace,
  activeRoute,
  onShowRoute,
  onResetRoute,
  onStartNavigation,
  isNavigating = false,
  isRouting,
}) {
  const navigate = useNavigate();
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);

  const distanceText = activeRoute
    ? `${activeRoute.distanceKm} km`
    : selectedPlace?.distanceKm !== undefined
      ? `${selectedPlace.distanceKm} km`
      : null;

  const timeText = activeRoute ? formatTravelTime(activeRoute.durationSec) : null;

  return (
    <>
      <div className="floating-top-controls">
        <button
          type="button"
          className="re-icon-btn"
          onClick={() => navigate(ROUTES.HOME)}
          data-tooltip="Home"
          aria-label="Home"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </button>

        <button
          type="button"
          className="re-icon-btn"
          data-tooltip="Info"
          aria-label="Info"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4" />
            <path d="M12 8h.01" />
          </svg>
        </button>

        <button
          type="button"
          className="re-icon-btn"
          onClick={onOpenGallery}
          data-tooltip="Gallery"
          aria-label="Gallery"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
          </svg>
        </button>

        <a
          href="https://magicaltimeline.com/United_Developer_V01/"
          target="_blank"
          rel="noopener noreferrer"
          className="re-icon-btn"
          data-tooltip="VR Tour"
          aria-label="VR Tour"
          style={{ textDecoration: 'none', fontWeight: 700, fontSize: '0.75rem' }}
        >
          VR
        </a>

        <div className="download-menu-wrapper">
          <button
            type="button"
            className={`re-icon-btn${isDownloadOpen ? ' active' : ''}`}
            onClick={() => setIsDownloadOpen((prev) => !prev)}
            data-tooltip="Download"
            aria-label="Download"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" x2="12" y1="15" y2="3" />
            </svg>
          </button>
          {isDownloadOpen && (
            <div className="download-dropdown">
              {DOWNLOAD_OPTIONS.map((label) => (
                <div key={label} className="download-dropdown-item">
                  {label}
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          className={`re-icon-btn${isAudioPlaying ? ' active' : ''}`}
          onClick={onToggleAudio}
          data-tooltip={isAudioPlaying ? 'Mute Sound' : 'Play Sound'}
          aria-label={isAudioPlaying ? 'Mute Sound' : 'Play Sound'}
        >
          {isAudioPlaying ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <line x1="22" x2="16" y1="9" y2="15" />
              <line x1="16" x2="22" y1="9" y2="15" />
            </svg>
          )}
        </button>
      </div>

      <div className="plot-status-legend" aria-label="Plot Status Legend">
        <span className="legend-item">
          <span className="legend-dot" style={{ background: '#22c55e' }} />
          Available
        </span>
        <span className="legend-item">
          <span className="legend-dot" style={{ background: '#ef4444' }} />
          Sold
        </span>
        <span className="legend-item">
          <span className="legend-dot" style={{ background: '#3b82f6' }} />
          Hold
        </span>
      </div>

      {selectedPlace && (
        <div className="route-bar">
          <button
            type="button"
            className="route-compass"
            onClick={onResetNorth}
            title="Reset North"
            aria-label="Reset North"
            style={{ border: 'none', cursor: 'pointer', padding: 0 }}
          >
            <svg
              width="48"
              height="48"
              viewBox="0 0 32 32"
              fill="none"
              style={{ transform: `rotate(${-bearing}deg)`, transition: 'transform 0.15s ease-out' }}
            >
              <circle cx="16" cy="16" r="14.5" stroke="#0f172a" strokeWidth="1.5" />
              <text x="16" y="8" textAnchor="middle" fontSize="6" fontWeight="800" fill="#0f172a">N</text>
              <text x="16" y="28" textAnchor="middle" fontSize="6" fontWeight="800" fill="#0f172a">S</text>
              <text x="26.5" y="18" textAnchor="middle" fontSize="6" fontWeight="800" fill="#0f172a">E</text>
              <text x="5.5" y="18" textAnchor="middle" fontSize="6" fontWeight="800" fill="#0f172a">W</text>
              <polygon points="16,9.5 18.5,16 13.5,16" fill="#ef4444" />
              <polygon points="16,22.5 18.5,16 13.5,16" fill="#0f172a" />
            </svg>
          </button>

          <div className="route-chip">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span>{selectedPlace.name}</span>
          </div>

          {distanceText && (
            <div className="route-chip">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="6" cy="19" r="3" />
                <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
                <circle cx="18" cy="5" r="3" />
              </svg>
              <span>{distanceText}</span>
            </div>
          )}

          {timeText && (
            <div className="route-chip">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>{timeText}</span>
            </div>
          )}

          <button
            type="button"
            className="route-action-btn"
            onClick={activeRoute ? onResetRoute : () => onShowRoute()}
            disabled={isRouting}
          >
            <span>{isRouting ? 'Routing...' : activeRoute ? 'Hide Route' : '📍 Show Route'}</span>
          </button>
        </div>
      )}
    </>
  );
}
