import { BUILDING_COORDINATES } from '../constants/mapConfig';

export const PROJECT_DATA = {
  name: 'Khamano Township',
  tagline: 'Live Green, Live Grand',
  locationLabel: 'Khamanon, Punjab 141801',
  coordinates: BUILDING_COORDINATES,
  description:
    'A contemporary residential landmark thoughtfully designed for modern living, combining open green spaces, seamless highway connectivity, and refined architecture.',
  vision:
    'To craft sustainable, future-ready living spaces that elevate everyday comfort and community well-being.',
  mission:
    'Delivering architectural excellence, transparent quality, and enduring value for every resident.',
  brochureUrl: '/brochure.pdf', // Place your actual PDF brochure in public/brochure.pdf
  walkthroughUrl: '', // Add your 360° virtual tour URL or Matterport link here
  videoUrl: '', // Add your project video MP4 or YouTube embed URL here
  audioUrl: '', // Add your ambient background MP3 in public/audio/ambient.mp3
  specifications: [
    { category: 'Structure', detail: 'Earthquake-resistant RCC framed structure' },
    { category: 'Flooring', detail: 'Vitrified tiles in living/dining; laminated wooden flooring in master bedroom' },
    { category: 'Kitchen', detail: 'Modular kitchen with granite countertop and stainless steel sink' },
    { category: 'Doors & Windows', detail: 'UPVC / anodized aluminum glazed windows with flush doors' },
    { category: 'Electrical', detail: 'Concealed copper wiring with modular switches and power backup' },
    { category: 'Security', detail: '24/7 CCTV surveillance, gated entry, and intercom facility' },
  ],
};
