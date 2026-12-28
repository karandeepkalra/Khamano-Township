import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

maplibregl.setWorkerUrl('/maplibre-gl-worker.mjs');
import { BUILDING_COORDINATES, SITE_PLAN_CONFIG } from '../../constants/mapConfig';
import { MAP_ANIMATION_CONFIG } from '../../constants/mapAnimationConfig';
import { PROJECT_DATA } from '../../data/projectData';
import { createThreeModelLayer } from '../../services/threeModelLayer';
import { usePlotInventory } from '../../hooks/usePlotInventory';
import './InteractiveMap.css';

const ROUTE_SOURCE_ID = 'active-route-source';
const ROUTE_LAYER_ID = 'active-route-layer';

export function InteractiveMap({
  markers = [],
  selectedPlace = null,
  activeRoute = null,
  connectivityRoutes = [],
  cameraTarget = null,
  userPosition = null,
  onSelectMarker,
  onBearingChange,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const threeLayerRef = useRef(null);
  const markersRef = useRef([]);
  const userMarkerRef = useRef(null);
  const { inventoryById } = usePlotInventory({ enabled: true });
  const latestInventoryRef = useRef(inventoryById);

  useEffect(() => {
    latestInventoryRef.current = inventoryById;
    if (threeLayerRef.current) {
      threeLayerRef.current.updatePlotColors(inventoryById);
    }
  }, [inventoryById]);

  // Initialize MapLibre GL 3D Satellite Map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = new maplibregl.Map({
      container: containerRef.current,
      center: [BUILDING_COORDINATES.lng, BUILDING_COORDINATES.lat],
      zoom: 4.5,
      pitch: 0,
      bearing: 0,
      maxPitch: 60,
      antialias: true,
      attributionControl: false,
      style: {
        version: 8,
        sources: {
          'esri-satellite': {
            type: 'raster',
            tiles: [
              'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            ],
            tileSize: 256,
            maxzoom: 17,
            attribution: 'Tiles &copy; Esri',
          },
          'road-labels': {
            type: 'raster',
            tiles: [
              'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
            ],
            tileSize: 256,
            maxzoom: 17,
          },
        },
        layers: [
          { id: 'satellite-layer', type: 'raster', source: 'esri-satellite' },
          { id: 'labels-layer', type: 'raster', source: 'road-labels' },
        ],
      },
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
    map.addControl(new maplibregl.FullscreenControl(), 'bottom-right');
    map.addControl(
      {
        onAdd() {
          const container = document.createElement('div');
          container.className = 'maplibregl-ctrl maplibregl-ctrl-group';
          const link = document.createElement('a');
          link.href = 'https://magicaltimeline.com/United_Developer_V01/';
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.title = 'VR Tour';
          link.setAttribute('aria-label', 'VR Tour');
          link.textContent = 'VR';
          link.style.display = 'flex';
          link.style.alignItems = 'center';
          link.style.justifyContent = 'center';
          link.style.width = '29px';
          link.style.height = '29px';
          link.style.color = '#333333';
          link.style.textDecoration = 'none';
          link.style.fontWeight = '700';
          link.style.fontSize = '11px';
          link.style.letterSpacing = '0.02em';
          link.style.cursor = 'pointer';
          container.appendChild(link);
          return container;
        },
        onRemove() {},
      },
      'bottom-right',
    );

    map.on('rotate', () => {
      if (onBearingChange) onBearingChange(map.getBearing());
    });

    // Main Building Marker (click to zoom to site plan)
    const getResponsiveZoom = (desktopZoom) => {
      if (window.innerWidth < 640) return Math.max(desktopZoom - 1.3, 1);
      if (window.innerWidth < 1024) return Math.max(desktopZoom - 0.7, 1);
      return desktopZoom;
    };

    const buildingEl = document.createElement('div');
    buildingEl.className = 'marker-with-label always-show';
    buildingEl.innerHTML = `<div class="hotspot-label">${PROJECT_DATA.name}</div><div class="building-pulse-marker"></div>`;
    buildingEl.addEventListener('click', () => {
      map.flyTo({
        center: [76.3496, 30.8073],
        zoom: getResponsiveZoom(16.5),
        pitch: 0,
        bearing: 0,
        duration: 2800,
        curve: 1.5,
        essential: true,
        easing: (t) => 1 - Math.pow(1 - t, 3),
      });
    });
    new maplibregl.Marker({ element: buildingEl, anchor: 'bottom' })
      .setLngLat([BUILDING_COORDINATES.lng, BUILDING_COORDINATES.lat])
      .addTo(map);

    map.on('load', () => {
      // Click anywhere on the site plan area to zoom into it
      map.on('click', (e) => {
        const { lng, lat } = e.lngLat;
        const [tl, , br] = SITE_PLAN_CONFIG.coordinates;
        if (lng >= tl[0] && lng <= br[0] && lat <= tl[1] && lat >= br[1]) {
          map.flyTo({
            center: [76.3496, 30.8073],
            zoom: getResponsiveZoom(16.5),
            pitch: 0,
            bearing: 0,
            duration: 2800,
            curve: 1.5,
            essential: true,
            easing: (t) => 1 - Math.pow(1 - t, 3),
          });
        }
      });

      map.addSource(ROUTE_SOURCE_ID, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      map.addLayer({
        id: ROUTE_LAYER_ID,
        type: 'line',
        source: ROUTE_SOURCE_ID,
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': '#c6414a',
          'line-width': 5,
          'line-opacity': 0.95,
          'line-dasharray': [2, 2],
        },
      });

      const threeLayer = createThreeModelLayer();
      threeLayerRef.current = threeLayer;
      map.addLayer(threeLayer);
      threeLayer.updatePlotColors(latestInventoryRef.current);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Render Nearby or Connectivity Markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    if (connectivityRoutes.length > 0) {
      connectivityRoutes.forEach((city) => {
        const el = document.createElement('div');
        el.className = 'city-hub-badge';
        el.style.border = `4px solid ${city.color || '#2563eb'}`;
        el.textContent = city.name;
        el.addEventListener('click', () => {
          if (onSelectMarker) onSelectMarker(city);
        });

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([city.lng, city.lat])
          .addTo(map);
        markersRef.current.push(marker);
      });
      return;
    }

    markers.forEach((place) => {
      const isSelected = selectedPlace && selectedPlace.id === place.id;
      const el = document.createElement('div');
      el.className = `marker-with-label${isSelected ? ' always-show' : ''}`;
      el.innerHTML = `<div class="hotspot-label">${place.name}</div><div class="place-marker-dot${isSelected ? ' selected' : ''}"></div>`;
      el.addEventListener('click', () => {
        if (onSelectMarker) onSelectMarker(place);
      });

      const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([place.lng, place.lat])
        .addTo(map);
      markersRef.current.push(marker);
    });
  }, [markers, selectedPlace, connectivityRoutes, onSelectMarker]);

  // Render & Animate GeoJSON Routes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return undefined;

    const source = map.getSource(ROUTE_SOURCE_ID);
    console.log('[InteractiveMap] route effect:', {
      hasSource: Boolean(source),
      connectivityCount: connectivityRoutes.length,
      activeRoutePoints: activeRoute?.coordinates?.length || 0,
    });
    if (!source) return undefined;

    if (connectivityRoutes.length > 0) {
      const features = connectivityRoutes
        .filter((c) => c.coordinates?.length)
        .map((c) => ({
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: c.coordinates.map(([lat, lng]) => [lng, lat]),
          },
        }));

      source.setData({ type: 'FeatureCollection', features });

      const bounds = new maplibregl.LngLatBounds();
      bounds.extend([BUILDING_COORDINATES.lng, BUILDING_COORDINATES.lat]);
      connectivityRoutes.forEach((c) => bounds.extend([c.lng, c.lat]));
      map.fitBounds(bounds, { padding: 70, pitch: 0, duration: 1600 });
      return undefined;
    }

    if (!activeRoute || !activeRoute.coordinates?.length) {
      source.setData({ type: 'FeatureCollection', features: [] });
      return undefined;
    }

    source.setData({ type: 'FeatureCollection', features: [] });
    const lngLatPts = activeRoute.coordinates.map(([lat, lng]) => [lng, lat]);
    const bounds = new maplibregl.LngLatBounds();
    lngLatPts.forEach((pt) => bounds.extend(pt));
    map.fitBounds(bounds, { padding: 80, pitch: 0, duration: 1400 });

    const DRAW_DURATION_MS = 1600;
    const dashSteps = [
      [3, 2],
      [2, 2, 1],
      [1, 2, 2],
      [0, 2, 3],
    ];
    let dashStep = 0;
    let startTime = null;
    let lastCount = 0;
    let rafId = null;
    let started = false;

    const animateRoute = (timestamp) => {
      if (!startTime) startTime = timestamp;

      // Progressive draw from start to destination
      const drawProgress = Math.min((timestamp - startTime) / DRAW_DURATION_MS, 1);
      const count = Math.max(2, Math.floor(drawProgress * lngLatPts.length));
      if (count !== lastCount) {
        source.setData({
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: lngLatPts.slice(0, count),
          },
        });
        lastCount = count;
      }

      // Smooth flowing dash animation
      const nextStep = Math.floor((timestamp / 120) % dashSteps.length);
      if (nextStep !== dashStep) {
        try {
          map.setPaintProperty(ROUTE_LAYER_ID, 'line-dasharray', dashSteps[nextStep]);
        } catch {
          // Ignore if style is still reloading
        }
        dashStep = nextStep;
      }

      rafId = requestAnimationFrame(animateRoute);
    };

    const startDrawing = () => {
      if (started) return;
      started = true;
      rafId = requestAnimationFrame(animateRoute);
    };

    map.once('moveend', startDrawing);
    const fallbackTimer = setTimeout(startDrawing, 1450);

    return () => {
      map.off('moveend', startDrawing);
      clearTimeout(fallbackTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [activeRoute, connectivityRoutes]);

  // Smooth 3D Camera FlyTo
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !cameraTarget) return;

    const baseZoom =
      cameraTarget.zoom ??
      (cameraTarget.category === 'airport'
        ? MAP_ANIMATION_CONFIG.AIRPORT_ZOOM
        : MAP_ANIMATION_CONFIG.DEFAULT_DESTINATION_ZOOM);

    const targetZoom =
      window.innerWidth < 640
        ? Math.max(baseZoom - 1.3, 1)
        : window.innerWidth < 1024
          ? Math.max(baseZoom - 0.7, 1)
          : baseZoom;

    map.flyTo({
      center: [cameraTarget.lng, cameraTarget.lat],
      zoom: targetZoom,
      pitch: 0,
      bearing: 0,
      duration: MAP_ANIMATION_CONFIG.FLY_DURATION_SEC * 1000,
      essential: true,
    });
  }, [cameraTarget]);

  // Render live user GPS / Demo position marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!userPosition) {
      if (userMarkerRef.current) {
        userMarkerRef.current.remove();
        userMarkerRef.current = null;
      }
      return;
    }

    if (!userMarkerRef.current) {
      const el = document.createElement('div');
      el.className = 'building-pulse-marker';
      el.style.background = '#10b981';
      userMarkerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat([userPosition.lng, userPosition.lat])
        .addTo(map);
    } else {
      userMarkerRef.current.setLngLat([userPosition.lng, userPosition.lat]);
    }
  }, [userPosition]);

  return (
    <div className="interactive-map-wrapper">
      <div ref={containerRef} className="interactive-map-container" />
    </div>
  );
}
