import { useState, useEffect, useRef, useCallback } from 'react';
import { NAVIGATION_CONFIG } from '../constants/navigationConfig';
import { calculateDistance } from '../utils/calculateDistance';
import { formatTravelTime } from '../utils/formatTravelTime';
import { fetchRoute } from '../services/routingService';
import { speakInstruction, stopSpeaking } from '../services/voiceService';

function formatEta(durationSec) {
  const arrival = new Date(Date.now() + durationSec * 1000);
  return arrival.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function useVoiceNavigation({ activeRoute, destination, onRerouteSuccess }) {
  const [navMode, setNavMode] = useState(null); // null | 'demo' | 'live'
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [distanceToNextMeters, setDistanceToNextMeters] = useState(0);
  const [remainingDistanceKm, setRemainingDistanceKm] = useState(0);
  const [remainingDurationSec, setRemainingDurationSec] = useState(0);
  const [userPosition, setUserPosition] = useState(null);
  const [hasArrived, setHasArrived] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [voiceSettings, setVoiceSettings] = useState({
    lang: 'en-US',
    rate: 1,
    voiceURI: '',
  });

  const announcedRef = useRef(new Set());
  const lastRerouteRef = useRef(0);
  const watchIdRef = useRef(null);

  const steps = activeRoute?.steps || [];
  const currentStep = steps[currentStepIndex] || null;

  const speak = useCallback(
    (text) => {
      speakInstruction(text, { ...voiceSettings, isMuted });
    },
    [voiceSettings, isMuted]
  );

  const endNavigation = useCallback(() => {
    stopSpeaking();
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    announcedRef.current.clear();
    setNavMode(null);
    setIsPaused(false);
    setHasArrived(false);
    setUserPosition(null);
    setGpsError('');
  }, []);

  const startNavigation = useCallback(
    (mode) => {
      if (!activeRoute || !steps.length) return;
      announcedRef.current.clear();
      setHasArrived(false);
      setGpsError('');
      setCurrentStepIndex(0);
      setRemainingDistanceKm(activeRoute.distanceKm);
      setRemainingDurationSec(activeRoute.durationSec);
      setDistanceToNextMeters(Math.round(steps[0].distance || 0));
      setIsPaused(false);
      setNavMode(mode);

      if (activeRoute) {
        const timeText = formatTravelTime(activeRoute.durationSec);
        const destName = destination?.name || 'your destination';
        const summary = `The distance to ${destName} is ${activeRoute.distanceKm} kilometres, and it will take about ${timeText} to reach.`;
        announcedRef.current.add('step-0-start');
        speak(summary);
      }
    },
    [activeRoute, destination, steps.length, speak]
  );

  const repeatInstruction = useCallback(() => {
    if (activeRoute) {
      const timeText = formatTravelTime(remainingDurationSec || activeRoute.durationSec);
      const destName = destination?.name || 'your destination';
      speak(`The distance to ${destName} is ${remainingDistanceKm || activeRoute.distanceKm} kilometres, and it will take about ${timeText} to reach.`);
    }
  }, [activeRoute, destination, remainingDistanceKm, remainingDurationSec, speak]);

  // Guided Demo Mode
  useEffect(() => {
    if (navMode !== 'demo' || isPaused || hasArrived || !steps.length) return undefined;

    const timer = setInterval(() => {
      setCurrentStepIndex((prev) => {
        const next = prev + 1;
        if (next >= steps.length) {
          setHasArrived(true);
          setRemainingDistanceKm(0);
          setRemainingDurationSec(0);
          speak('You have arrived at your destination.');
          return prev;
        }

        const nextStep = steps[next];
        setDistanceToNextMeters(Math.round(nextStep.distance || 0));
        setUserPosition(nextStep.maneuverLocation);

        const remDist = steps.slice(next).reduce((acc, s) => acc + (s.distance || 0), 0);
        const remDur = steps.slice(next).reduce((acc, s) => acc + (s.duration || 0), 0);
        setRemainingDistanceKm(Number((remDist / 1000).toFixed(2)));
        setRemainingDurationSec(remDur);

        speak(nextStep.instruction);
        return next;
      });
    }, NAVIGATION_CONFIG.DEMO_STEP_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [navMode, isPaused, hasArrived, steps, speak]);

  // Live GPS Navigation Mode
  useEffect(() => {
    if (navMode !== 'live' || isPaused || hasArrived || !destination) return undefined;

    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return undefined;
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setUserPosition({ lat, lng });
        setGpsError('');

        // Check arrival
        const distToDestMeters = calculateDistance(lat, lng, destination.lat, destination.lng) * 1000;
        setRemainingDistanceKm(Number((distToDestMeters / 1000).toFixed(2)));
        setRemainingDurationSec((distToDestMeters / 1000 / 40) * 3600);

        if (distToDestMeters <= NAVIGATION_CONFIG.ARRIVAL_THRESHOLD_METERS) {
          setHasArrived(true);
          speak('You have arrived at your destination.');
          if (watchIdRef.current !== null) {
            navigator.geolocation.clearWatch(watchIdRef.current);
            watchIdRef.current = null;
          }
          return;
        }

        // Check distance to current maneuver
        const step = steps[currentStepIndex];
        if (step?.maneuverLocation) {
          const distToTurn =
            calculateDistance(lat, lng, step.maneuverLocation.lat, step.maneuverLocation.lng) * 1000;
          setDistanceToNextMeters(Math.round(distToTurn));

          const { FAR, NEAR, IMMEDIATE } = NAVIGATION_CONFIG.ANNOUNCEMENT_THRESHOLDS_METERS;
          if (distToTurn <= IMMEDIATE && !announcedRef.current.has(`${step.id}-imm`)) {
            announcedRef.current.add(`${step.id}-imm`);
            speak(step.instruction);
            if (currentStepIndex + 1 < steps.length) {
              setCurrentStepIndex((prev) => prev + 1);
            }
          } else if (distToTurn <= NEAR && !announcedRef.current.has(`${step.id}-near`)) {
            announcedRef.current.add(`${step.id}-near`);
            speak(`In ${Math.round(distToTurn)} metres, ${step.instruction}`);
          } else if (distToTurn <= FAR && !announcedRef.current.has(`${step.id}-far`)) {
            announcedRef.current.add(`${step.id}-far`);
            speak(`In 1 kilometre, ${step.instruction}`);
          }
        }

        // Check route deviation & auto-reroute
        if (activeRoute?.coordinates?.length) {
          let minDistMeters = Infinity;
          for (let i = 0; i < activeRoute.coordinates.length; i += 5) {
            const [rLat, rLng] = activeRoute.coordinates[i];
            const d = calculateDistance(lat, lng, rLat, rLng) * 1000;
            if (d < minDistMeters) minDistMeters = d;
          }

          const now = Date.now();
          if (
            minDistMeters > NAVIGATION_CONFIG.REROUTE_DEVIATION_METERS &&
            now - lastRerouteRef.current > NAVIGATION_CONFIG.REROUTE_COOLDOWN_MS
          ) {
            lastRerouteRef.current = now;
            try {
              const newRoute = await fetchRoute({ lat, lng }, destination, 'driving');
              if (onRerouteSuccess) onRerouteSuccess(newRoute);
              setCurrentStepIndex(0);
              announcedRef.current.clear();
              speak('Rerouting.');
            } catch {
              // Ignore transient reroute failure
            }
          }
        }
      },
      (err) => {
        setGpsError(err.message || 'Unable to access GPS location.');
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [navMode, isPaused, hasArrived, destination, steps, currentStepIndex, activeRoute, speak, onRerouteSuccess]);

  return {
    isNavigating: Boolean(navMode),
    navMode,
    isPaused,
    isMuted,
    currentStep,
    distanceToNextMeters,
    remainingDistanceKm,
    remainingDurationSec,
    etaText: formatEta(remainingDurationSec),
    userPosition,
    hasArrived,
    gpsError,
    voiceSettings,
    setVoiceSettings,
    setIsMuted,
    startNavigation,
    pauseNavigation: () => setIsPaused(true),
    resumeNavigation: () => setIsPaused(false),
    endNavigation,
    repeatInstruction,
  };
}
