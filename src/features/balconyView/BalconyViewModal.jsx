import { useState } from 'react';
import { Modal } from '../../components/modals/Modal';
import { BALCONY_VIEWS } from '../../data/galleryData';

export function BalconyViewModal({ isOpen, onClose }) {
  const [selectedId, setSelectedId] = useState(BALCONY_VIEWS[0].id);
  const current = BALCONY_VIEWS.find((v) => v.id === selectedId) || BALCONY_VIEWS[0];

  return (
    <Modal isOpen={isOpen} title="Balcony View" onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {BALCONY_VIEWS.map((view) => (
            <button
              key={view.id}
              type="button"
              onClick={() => setSelectedId(view.id)}
              className={view.id === selectedId ? 're-btn-primary' : 're-btn-secondary'}
            >
              {view.label}
            </button>
          ))}
        </div>
        <img
          src={current.src}
          alt={current.label}
          style={{
            width: '100%',
            maxHeight: '55vh',
            objectFit: 'cover',
            borderRadius: '10px',
            transition: 'opacity 0.4s ease',
          }}
        />
        <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.9375rem' }}>{current.description}</p>
      </div>
    </Modal>
  );
}
