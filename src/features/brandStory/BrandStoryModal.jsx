import { Modal } from '../../components/modals/Modal';
import { PROJECT_DATA } from '../../data/projectData';

export function BrandStoryModal({ isOpen, onClose }) {
  return (
    <Modal isOpen={isOpen} title={`About ${PROJECT_DATA.name}`} onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', lineHeight: 1.6 }}>
        <p style={{ margin: 0, color: '#e2e8f0' }}>{PROJECT_DATA.description}</p>
        <div>
          <h3 style={{ margin: '0 0 0.25rem', fontSize: '1rem', color: '#38bdf8' }}>Our Vision</h3>
          <p style={{ margin: 0, color: '#cbd5e1' }}>{PROJECT_DATA.vision}</p>
        </div>
        <div>
          <h3 style={{ margin: '0 0 0.25rem', fontSize: '1rem', color: '#38bdf8' }}>Our Mission</h3>
          <p style={{ margin: 0, color: '#cbd5e1' }}>{PROJECT_DATA.mission}</p>
        </div>
        <div style={{ paddingTop: '0.5rem' }}>
          <a
            href={PROJECT_DATA.brochureUrl}
            download
            className="re-btn-primary"
            style={{ display: 'inline-block', textDecoration: 'none' }}
          >
            Download Brochure (PDF)
          </a>
        </div>
      </div>
    </Modal>
  );
}
