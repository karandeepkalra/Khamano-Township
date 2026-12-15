import { Routes, Route } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { HeroOverlay } from '../components/hero/HeroOverlay';
import { MapExperiencePage } from '../pages/MapExperiencePage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<HeroOverlay />} />
      <Route path="/map" element={<MapExperiencePage />} />
    </Routes>
  );
}
