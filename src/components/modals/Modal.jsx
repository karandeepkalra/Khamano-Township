import './Modal.css';

export function Modal({ isOpen, title, onClose, children }) {
  if (!isOpen) return null;

  return (
    <div className="re-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="re-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="re-modal-header">
          <h2>{title}</h2>
          <button type="button" className="re-modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="re-modal-body">{children}</div>
      </div>
    </div>
  );
}
