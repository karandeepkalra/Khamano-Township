export function Input({
  label,
  id,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  error = '',
  required = false,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginBottom: '0.75rem' }}>
      {label && (
        <label htmlFor={id} style={{ fontSize: '0.875rem', fontWeight: 500 }}>
          {label}
        </label>
      )}
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        style={{
          padding: '0.5rem 0.75rem',
          borderRadius: 'var(--radius-sm)',
          border: `1px solid ${error ? 'var(--color-danger)' : 'var(--color-border)'}`,
          fontSize: '0.875rem',
          outline: 'none',
        }}
      />
      {error && (
        <span style={{ color: 'var(--color-danger)', fontSize: '0.75rem' }}>{error}</span>
      )}
    </div>
  );
}
