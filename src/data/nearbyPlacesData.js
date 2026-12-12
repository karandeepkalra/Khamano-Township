export const NEARBY_CATEGORIES = [
  { id: 'school', label: 'Schools & Universities', icon: '🎓', overpassTag: 'amenity~"school|university|college"' },
  { id: 'hospital', label: 'Hospitals', icon: '🏥', overpassTag: 'amenity~"hospital|clinic"' },
  { id: 'mall', label: 'Shopping Malls', icon: '🛍️', overpassTag: 'shop~"mall|supermarket|department_store"' },
  { id: 'restaurant', label: 'Restaurants', icon: '🍽️', overpassTag: 'amenity~"restaurant|cafe"' },
  { id: 'park', label: 'Parks', icon: '🌿', overpassTag: 'leisure="park"' },
  { id: 'hotel', label: 'Hotels', icon: '🏨', overpassTag: 'tourism~"hotel|guest_house"' },
  { id: 'airport', label: 'Airport', icon: '✈️', overpassTag: 'aeroway="aerodrome"' },
  { id: 'railway', label: 'Railway Stations', icon: '🚆', overpassTag: 'railway="station"' },
  { id: 'landmark', label: 'Important Landmarks', icon: '🏛️', overpassTag: 'historic~"monument|memorial"' },
];

// Fallback/curated nearby places around 30.80829, 76.34718
export const NEARBY_PLACES_FALLBACK = {
  school: [
    { id: 's1', name: 'Khamanon Public School', lat: 30.8145, lng: 76.3489, category: 'school' },
    { id: 's2', name: 'Government Senior Secondary School, Khamanon', lat: 30.8162, lng: 76.3441, category: 'school' },
  ],
  hospital: [
    { id: 'h1', name: 'Civil Hospital Khamanon', lat: 30.8158, lng: 76.3498, category: 'hospital' },
  ],
  mall: [
    { id: 'm1', name: 'Khamanon Main Market', lat: 30.8151, lng: 76.3462, category: 'mall' },
  ],
  restaurant: [
    { id: 'r1', name: 'Highway Dine & Cafe (NH-95)', lat: 30.8129, lng: 76.3425, category: 'restaurant' },
  ],
  park: [
    { id: 'p1', name: 'Khamanon Community Park', lat: 30.8138, lng: 76.3475, category: 'park' },
  ],
  hotel: [
    { id: 'ho1', name: 'Hotel Highway Retreat', lat: 30.8118, lng: 76.3412, category: 'hotel' },
  ],
  airport: [
    { id: 'a1', name: 'Chandigarh International Airport', lat: 30.6735, lng: 76.7885, category: 'airport' },
  ],
  railway: [
    { id: 'rw1', name: 'Samrala Railway Station', lat: 30.8364, lng: 76.1916, category: 'railway' },
  ],
  landmark: [
    { id: 'lm1', name: 'Khamanon Town Center', lat: 30.8152, lng: 76.3464, category: 'landmark' },
  ],
};
