/**
 * Renders a single full-bleed background slide layer.
 */
export function BackgroundImage({ src, isActive }) {
  return (
    <div
      className={`bg-slide${isActive ? ' active' : ''}`}
      style={{ backgroundImage: `url("${src}")` }}
      aria-hidden="true"
    />
  );
}
