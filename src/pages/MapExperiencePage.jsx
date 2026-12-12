import { useState, useCallback } from 'react';
import { BUILDING_COORDINATES } from '../constants/mapConfig';
import { PROJECT_DATA } from '../data/projectData';
import { CONNECTIVITY_DESTINATIONS } from '../data/connectivityData';
import { fetchNearbyPlaces } from '../services/placesService';
import { fetchRoute } from '../services/routingService';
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
  const [activeModal, setActiveModal] = useState(null);

  const { cameraTarget, flyToDestination, returnToBuilding } = useMapCamera();
  const { isPlaying, toggleAudio, hasAudio } = useAudio(PROJECT_DATA.audioUrl);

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
        setSelectedPlace(places[0]);
        flyToDestination(places[0]);
      } else {
        setSelectedPlace(null);
        returnToBuilding();
      }
    },
    [flyToDestination, returnToBuilding]
  );

  const handleSelectMarker = useCallback(
    (place) => {
      setSelectedPlace(place);
      setActiveRoute(null);
      flyToDestination(place);
    },
    [flyToDestination]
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
