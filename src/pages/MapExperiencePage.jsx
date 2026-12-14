import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BUILDING_COORDINATES } from '../constants/mapConfig';
import { PROJECT_DATA } from '../data/projectData';
import { CONNECTIVITY_DESTINATIONS } from '../data/connectivityData';
import { NEARBY_CATEGORIES } from '../data/nearbyPlacesData';
import { fetchNearbyPlaces } from '../services/placesService';
import { fetchRoute } from '../services/routingService';
import { calculateDistance } from '../utils/calculateDistance';
import { formatTravelTime } from '../utils/formatTravelTime';
import { speakInstruction } from '../services/voiceService';
import { useAudio } from '../hooks/useAudio';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useMapCamera } from '../hooks/useMapCamera';
import { InteractiveMap } from '../components/map/InteractiveMap';
import { SidebarMenu } from '../components/layout/SidebarMenu';
import { FloatingControls } from '../components/controls/FloatingControls';
import { GalleryModal } from '../features/gallery/GalleryModal';
import { BalconyViewModal } from '../features/balconyView/BalconyViewModal';
import { BrandStoryModal } from '../features/brandStory/BrandStoryModal';
import { WalkthroughModal } from '../features/walkthrough/WalkthroughModal';
import { SpecificationsModal } from '../features/specifications/SpecificationsModal';

export function MapExperiencePage() {
  const [activeSection, setActiveSection] = useState('overview');
  const [activeNearbyCategory, setActiveNearbyCategory] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [activeRoute, setActiveRoute] = useState(null);
  const [connectivityRoutes, setConnectivityRoutes] = useState([]);
  const [travelMode, setTravelMode] = useState('driving');
  const [isRouting, setIsRouting] = useState(false);
  const [bearing, setBearing] = useState(-20);
  const [activeModal, setActiveModal] = useState(null);
  const [showBookPlot, setShowBookPlot] = useState(false);
  const navigate = useNavigate();

  // Ensure browser Back button from /map returns to / when opened directly
  useEffect(() => {
    if (window.history.state?.idx === 0) {
      window.history.replaceState({ idx: 0 }, '', '/');
      window.history.pushState({ idx: 1 }, '', '/map');
    }
  }, []);

  const { cameraTarget, flyToDestination, returnToBuilding } = useMapCamera();
  const { isPlaying, toggleAudio } = useAudio(PROJECT_DATA.audioUrl);

  const handleVoiceCommand = useCallback((text) => {
    const lower = text.toLowerCase();
    if (lower.includes('gallery')) setActiveModal('gallery');
    else if (lower.includes('balcony')) setActiveModal('balcony');
    else if (lower.includes('story') || lower.includes('about')) setActiveModal('brand');
    else if (lower.includes('spec')) setActiveModal('specs');
    else if (lower.includes('walkthrough')) setActiveModal('walkthrough');
    else if (lower.includes('video')) setActiveModal('video');
    else if (lower.includes('overview') || lower.includes('building')) {
      returnToBuilding();
    }
  }, [returnToBuilding]);

  const { isSupported, isListening, startListening, stopListening } =
    useSpeechRecognition(handleVoiceCommand);

  const handleReturnToBuilding = useCallback(() => {
    setActiveSection('overview');
    setActiveNearbyCategory(null);
    setSelectedPlace(null);
    setActiveRoute(null);
    setConnectivityRoutes([]);
    returnToBuilding();
  }, [returnToBuilding]);

  const handleSelectMarker = useCallback(
    async (place) => {
      setSelectedPlace(place);
      setActiveRoute(null);
      flyToDestination(place);
      try {
        const route = await fetchRoute(BUILDING_COORDINATES, place, travelMode);
        speakInstruction(
          `The distance to ${place.name} is ${route.distanceKm} kilometres, and it will take about ${formatTravelTime(route.durationSec)} to reach.`
        );
      } catch {
        // Ignore voice summary if routing fails
      }
    },
    [flyToDestination, travelMode]
  );

  const handleOpenNearby = useCallback(async () => {
    setActiveSection('nearby');
    setActiveNearbyCategory(null);
    setSelectedPlace(null);
    setActiveRoute(null);
    setConnectivityRoutes([]);
    const allGroups = await Promise.all(
      NEARBY_CATEGORIES.map((cat) => fetchNearbyPlaces(cat.id))
    );
    setMarkers(allGroups.flat());
    flyToDestination({ lat: 30.8122, lng: 76.3472, zoom: 15 });
  }, [flyToDestination]);

  const handleSelectNearbyCategory = useCallback(
    async (categoryId) => {
      setActiveSection('nearby');
      setActiveNearbyCategory(categoryId);
      setMarkers([]);
      setSelectedPlace(null);
      setActiveRoute(null);
      setConnectivityRoutes([]);
      const places = await fetchNearbyPlaces(categoryId);
      setMarkers(places);
      if (places.length > 0) {
        handleSelectMarker(places[0]);
      } else {
        setSelectedPlace(null);
        returnToBuilding();
      }
    },
    [handleSelectMarker, returnToBuilding]
  );

  const handleOpenConnectivity = useCallback(async () => {
    setActiveSection('connectivity');
    setActiveRoute(null);
    setSelectedPlace(null);
    const results = await Promise.all(
      CONNECTIVITY_DESTINATIONS.map(async (city) => {
        try {
          const route = await fetchRoute(BUILDING_COORDINATES, city, 'driving');
          return { ...city, coordinates: route.coordinates };
        } catch {
          return {
            ...city,
            coordinates: [
              [BUILDING_COORDINATES.lat, BUILDING_COORDINATES.lng],
              [city.lat, city.lng],
            ],
          };
        }
      })
    );
    setConnectivityRoutes(results);
  }, []);

  const handleSelectConnectivity = useCallback(
    async (dest) => {
      setActiveSection('connectivity');
      setConnectivityRoutes([]);
      setMarkers([dest]);
      setSelectedPlace(dest);
      setIsRouting(true);
      try {
        const route = await fetchRoute(BUILDING_COORDINATES, dest, travelMode);
        setActiveRoute(route);
        speakInstruction(
          `The distance to ${dest.name} is ${route.distanceKm} kilometres, and it will take about ${formatTravelTime(route.durationSec)} to reach.`
        );
      } catch {
        flyToDestination(dest);
      } finally {
        setIsRouting(false);
      }
    },
    [travelMode, flyToDestination]
  );

  const handleShowRoute = useCallback(
    async (modeOverride) => {
      if (!selectedPlace) return;
      const modeToUse = typeof modeOverride === 'string' ? modeOverride : travelMode;
      setConnectivityRoutes([]);
      setActiveRoute(null);
      if (activeSection === 'connectivity') {
        setMarkers([selectedPlace]);
      }
      setIsRouting(true);
      try {
        const route = await fetchRoute(BUILDING_COORDINATES, selectedPlace, modeToUse);
        setActiveRoute(route);
      } catch {
        const distanceKm = calculateDistance(
          BUILDING_COORDINATES.lat,
          BUILDING_COORDINATES.lng,
          selectedPlace.lat,
          selectedPlace.lng
        );
        setActiveRoute({
          coordinates: [
            [BUILDING_COORDINATES.lat, BUILDING_COORDINATES.lng],
            [selectedPlace.lat, selectedPlace.lng],
          ],
          distanceKm,
          durationSec: (distanceKm / 35) * 3600,
        });
      } finally {
        setIsRouting(false);
      }
    },
    [selectedPlace, travelMode]
  );

  const handleChangeTravelMode = useCallback(
    (newMode) => {
      setTravelMode(newMode);
      if (activeRoute && selectedPlace) {
        handleShowRoute(newMode);
      }
    },
    [activeRoute, selectedPlace, handleShowRoute]
  );

  const handleResetRoute = useCallback(() => {
    setActiveRoute(null);
    setSelectedPlace(null);
    returnToBuilding();
  }, [returnToBuilding]);

  return (
    <>
      <InteractiveMap
        markers={markers}
        selectedPlace={selectedPlace}
        activeRoute={activeRoute}
        connectivityRoutes={connectivityRoutes}
        cameraTarget={cameraTarget}
        onSelectMarker={handleSelectMarker}
        onBearingChange={setBearing}
        onSitePlanClick={() => setShowBookPlot(true)}
      />

      {showBookPlot && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 35,
            background: 'rgba(15, 23, 42, 0.94)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(56, 189, 248, 0.5)',
            borderRadius: '12px',
            padding: '0.65rem 1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            color: '#f8fafc',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45)',
          }}
        >
          <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>
            Khamano Township Site Plan
          </span>
          <button
            type="button"
            onClick={() => navigate('/site-plan')}
            style={{
              background: '#2563eb',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              padding: '0.45rem 0.9rem',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Book Plot
          </button>
          <button
            type="button"
            onClick={() => setShowBookPlot(false)}
            aria-label="Close"
            style={{
              background: 'transparent',
              color: '#94a3b8',
              border: 'none',
              fontSize: '1rem',
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>
      )}

      <SidebarMenu
        activeSection={activeSection}
        activeNearbyCategory={activeNearbyCategory}
        nearbyPlaces={markers}
        selectedPlace={selectedPlace}
        onOpenNearby={handleOpenNearby}
        onSelectOverview={handleReturnToBuilding}
        onSelectNearbyCategory={handleSelectNearbyCategory}
        onSelectPlace={handleSelectMarker}
        onOpenConnectivity={handleOpenConnectivity}
        onSelectConnectivity={handleSelectConnectivity}
        onOpenModal={setActiveModal}
      />

      <FloatingControls
        onOpenGallery={() => setActiveModal('gallery')}
        isAudioPlaying={isPlaying}
        onToggleAudio={toggleAudio}
        bearing={bearing}
        onResetNorth={handleReturnToBuilding}
        selectedPlace={selectedPlace}
        activeRoute={activeRoute}
        onShowRoute={() => handleShowRoute()}
        onResetRoute={() => {
          setActiveRoute(null);
          if (activeSection === 'connectivity') {
            handleOpenConnectivity();
          }
        }}
        isRouting={isRouting}
      />

      <GalleryModal isOpen={activeModal === 'gallery'} onClose={() => setActiveModal(null)} />
      <BalconyViewModal isOpen={activeModal === 'balcony'} onClose={() => setActiveModal(null)} />
      <BrandStoryModal isOpen={activeModal === 'brand'} onClose={() => setActiveModal(null)} />
      <WalkthroughModal
        isOpen={activeModal === 'walkthrough' || activeModal === 'video'}
        mode={activeModal === 'video' ? 'video' : 'walkthrough'}
        onClose={() => setActiveModal(null)}
      />
      <SpecificationsModal isOpen={activeModal === 'specs'} onClose={() => setActiveModal(null)} />
    </>
  );
}
