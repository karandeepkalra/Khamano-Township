import { BrowserRouter, useLocation } from 'react-router-dom';
import { AnimatedBackground } from './components/background/AnimatedBackground';
import { WeatherWidget } from './components/widgets/WeatherWidget';
import { DateTimeWidget } from './components/widgets/DateTimeWidget';
import { AppRoutes } from './routes/AppRoutes';
import { ROUTES } from './constants/routes';

function AppShell() {
  const { pathname } = useLocation();
  const isHome = pathname === ROUTES.HOME;

  return (
    <>
      {isHome && <AnimatedBackground />}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <AppRoutes />
      </div>
      {isHome && (
        <>
          <WeatherWidget />
          <DateTimeWidget />
        </>
      )}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
