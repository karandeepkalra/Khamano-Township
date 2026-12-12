import { ENV } from '../../config/env';

export function Header() {
  return (
    <header
      style={{
        backgroundColor: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
        padding: '0.875rem 1.5rem',
      }}
    >
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{ENV.APP_NAME}</h1>
      </div>
    </header>
  );
}
