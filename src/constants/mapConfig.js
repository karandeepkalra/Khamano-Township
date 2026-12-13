export const BUILDING_COORDINATES = {
  lat: 30.808292388916016,
  lng: 76.34718322753906,
};

export const SITE_PLAN_CONFIG = {
  url: '/Site Plan Full.png',
  // [lng, lat] order: top-left, top-right, bottom-right, bottom-left
  coordinates: [
    [76.34702, 30.80898],
    [76.35175, 30.80898],
    [76.35175, 30.80595],
    [76.34702, 30.80595],
  ],
  opacity: 0.92,
};

export const MAP_CONFIG = {
  DEFAULT_ZOOM: 17,
  NEARBY_ZOOM: 14,
  CONNECTIVITY_ZOOM: 12,
  MIN_ZOOM: 5,
  MAX_ZOOM: 19,
  FLY_DURATION_SEC: 1.4,
  TILE_LAYERS: {
    satellite: {
      label: 'Satellite',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Tiles &copy; Esri',
    },
    street: {
      label: 'Street',
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; OpenStreetMap contributors',
    },
  },
};
