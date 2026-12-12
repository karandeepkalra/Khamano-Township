import { Header } from './Header';

export function MainLayout({ children }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <main className="container" style={{ flex: 1, width: '100%' }}>
        {children}
      </main>
    </div>
  );
}
