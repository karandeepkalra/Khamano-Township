import { useState, useEffect } from 'react';
import { VOICE_LANGUAGES } from '../../constants/navigationConfig';
import { getAvailableVoices } from '../../services/voiceService';
import { formatTravelTime } from '../../utils/formatTravelTime';
import './NavigationPanel.css';

function getTurnArrow(modifier = '') {
  if (modifier.includes('left')) return '↰';
  if (modifier.includes('right')) return '↱';
  if (modifier.includes('uturn')) return '↶';
  return '↑';
}

export function NavigationPanel({
  navMode,
  isPaused,
  isMuted,
  currentStep,
  distanceToNextMeters,
  remainingDistanceKm,
  remainingDurationSec,
  etaText,
  hasArrived,
  gpsError,
  voiceSettings,
  onChangeVoiceSettings,
  onToggleMute,
  onRepeat,
  onPause,
  onResume,
  onEnd,
}) {
  const [showSettings, setShowSettings] = useState(false);
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    setVoices(getAvailableVoices());
  }, []);

  return (
    <div className="nav-panel">
      <div className="nav-panel-top">
        <span className="nav-mode-badge">
          {navMode === 'demo' ? 'Guided Demo (Simulated)' : 'Live GPS Navigation'}
        </span>
        <button
          type="button"
          className="nav-btn"
          style={{ flex: 'none', padding: '4px 8px' }}
          onClick={() => setShowSettings((prev) => !prev)}
        >
          ⚙️ Voice
        </button>
      </div>

      {gpsError && (
        <div style={{ fontSize: '0.75rem', color: '#fca5a5' }}>⚠️ {gpsError}</div>
      )}

      {hasArrived ? (
        <div className="nav-instruction-box">
          <div className="nav-turn-icon" style={{ background: '#16a34a' }}>✓</div>
          <div>
            <strong>You have arrived at your destination!</strong>
            <div style={{ fontSize: '0.8125rem', color: '#94a3b8' }}>
              Navigation complete.
            </div>
          </div>
        </div>
      ) : (
        <div className="nav-instruction-box">
          <div className="nav-turn-icon">{getTurnArrow(currentStep?.modifier)}</div>
          <div>
            <strong style={{ fontSize: '0.9375rem' }}>
              {currentStep?.instruction || 'Follow the route'}
            </strong>
            <div style={{ fontSize: '0.8125rem', color: '#38bdf8' }}>
              In {distanceToNextMeters} m
            </div>
          </div>
        </div>
      )}

      <div className="nav-metrics">
        <span>Remaining: <strong>{remainingDistanceKm} km</strong></span>
        <span>Time: <strong>{formatTravelTime(remainingDurationSec)}</strong></span>
        <span>ETA: <strong>{etaText}</strong></span>
      </div>

      <div className="nav-actions">
        <button type="button" className="nav-btn" onClick={onToggleMute}>
          {isMuted ? '🔇 Unmute' : '🔊 Mute'}
        </button>
        <button type="button" className="nav-btn" onClick={onRepeat}>
          🔁 Repeat
        </button>
        <button
          type="button"
          className="nav-btn"
          onClick={isPaused ? onResume : onPause}
        >
          {isPaused ? '▶ Resume' : '⏸ Pause'}
        </button>
        <button type="button" className="nav-btn danger" onClick={onEnd}>
          {hasArrived ? 'Return to Map' : 'End'}
        </button>
      </div>

      {showSettings && (
        <div className="nav-settings-box">
          <div className="nav-settings-row">
            <label htmlFor="nav-lang">Language</label>
            <select
              id="nav-lang"
              value={voiceSettings.lang}
              onChange={(e) =>
                onChangeVoiceSettings((prev) => ({ ...prev, lang: e.target.value }))
              }
            >
              {VOICE_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          {voices.length > 0 && (
            <div className="nav-settings-row">
              <label htmlFor="nav-voice">Voice</label>
              <select
                id="nav-voice"
                value={voiceSettings.voiceURI}
                onChange={(e) =>
                  onChangeVoiceSettings((prev) => ({ ...prev, voiceURI: e.target.value }))
                }
                style={{ maxWidth: '200px' }}
              >
                <option value="">Default</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="nav-settings-row">
            <label htmlFor="nav-rate">Speed ({voiceSettings.rate}x)</label>
            <input
              id="nav-rate"
              type="range"
              min="0.7"
              max="1.5"
              step="0.1"
              value={voiceSettings.rate}
              onChange={(e) =>
                onChangeVoiceSettings((prev) => ({
                  ...prev,
                  rate: Number(e.target.value),
                }))
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
