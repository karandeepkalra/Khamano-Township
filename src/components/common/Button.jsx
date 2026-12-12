export function Button({
  children,
  variant = 'primary',
  type = 'button',
  disabled = false,
  onClick,
  style = {},
}) {
  const baseStyle = {
    padding: '0.5rem 1rem',
    borderRadius: 'var(--radius-sm)',
    border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontWeight: 500,
    fontSize: '0.875rem',
    opacity: disabled ? 0.6 : 1,
    backgroundColor:
      variant === 'danger'
        ? 'var(--color-danger)'
        : variant === 'secondary'
          ? '#e2e8f0'
          : 'var(--color-primary)',
    color: variant === 'secondary' ? 'var(--color-text)' : '#ffffff',
    ...style,
  };

  return (
    <button type={type} disabled={disabled} onClick={onClick} style={baseStyle}>
      {children}
    </button>
  );
}
