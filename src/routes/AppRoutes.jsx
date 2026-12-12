import { Routes, Route } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { MainLayout } from '../components/layout/MainLayout';

function HomePage() {
  return (
    <div style={{ padding: '2rem 0' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>
        Welcome
      </h2>
      <p style={{ color: 'var(--color-text-muted)' }}>
        Your React + Vite project is ready.
      </p>
    </div>
  );
}

export function AppRoutes() {
  return (
    <MainLayout>
      <Routes>
        <Route path={ROUTES.HOME} element={<HomePage />} />
      </Routes>
    </MainLayout>
  );
}
