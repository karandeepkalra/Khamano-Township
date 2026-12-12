import { Modal } from '../../components/modals/Modal';
import { PROJECT_DATA } from '../../data/projectData';

export function SpecificationsModal({ isOpen, onClose }) {
  return (
    <Modal isOpen={isOpen} title="Project Specifications" onClose={onClose}>
      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {PROJECT_DATA.specifications.map((spec) => (
          <div
            key={spec.category}
            style={{
              padding: '0.75rem 1rem',
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <strong style={{ color: '#38bdf8', fontSize: '0.875rem' }}>{spec.category}</strong>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.9375rem', color: '#e2e8f0' }}>
              {spec.detail}
            </p>
          </div>
        ))}
      </div>
    </Modal>
  );
}
