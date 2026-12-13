import { useState, useCallback, useEffect } from 'react';
import { BUILDING_COORDINATES } from '../constants/mapConfig';
import { PROJECT_DATA } from '../data/projectData';
import { CONNECTIVITY_DESTINATIONS } from '../data/connectivityData';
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
      console.log('[MapExperiencePage] handleSelectMarker:', place);
      setSelectedPlace(place);
      flyToDestination(place);
      setIsRouting(true);
      try {
        const route = await fetchRoute(BUILDING_COORDINATES, place, travelMode);
        setActiveRoute(route);
        speakInstruction(
          `The distance to ${place.name} is ${route.distanceKm} kilometres, and it will take about ${formatTravelTime(route.durationSec)} to reach.`
        );
      } catch (err) {
        console.warn('[MapExperiencePage] fetchRoute failed, using fallback:', err);
        const distanceKm = calculateDistance(
          BUILDING_COORDINATES.lat,
          BUILDING_COORDINATES.lng,
          place.lat,
          place.lng
        );
        setActiveRoute({
          coordinates: [
            [BUILDING_COORDINATES.lat, BUILDING_COORDINATES.lng],
            [place.lat, place.lng],
          ],
          distanceKm,
          durationSec: (distanceKm / 35) * 3600,
        });
      } finally {
        setIsRouting(false);
      }
    },
    [flyToDestination, travelMode]
  );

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
      />

      <SidebarMenu
        activeSection={activeSection}
        activeNearbyCategory={activeNearbyCategory}
        nearbyPlaces={markers}
        selectedPlace={selectedPlace}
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
        onResetRoute={handleResetRoute}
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
