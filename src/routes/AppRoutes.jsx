import { Routes, Route } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { HeroOverlay } from '../components/hero/HeroOverlay';
import { MapExperiencePage } from '../pages/MapExperiencePage';
import { InteractiveSitePlan } from '../components/sitePlan/InteractiveSitePlan';

export function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<HeroOverlay />} />
      <Route path="/map" element={<MapExperiencePage />} />
      <Route path="/site-plan" element={<InteractiveSitePlan />} />
    </Routes>
  );
}
