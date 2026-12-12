import { Modal } from '../../components/modals/Modal';
import { PROJECT_DATA } from '../../data/projectData';

export function WalkthroughModal({ isOpen, onClose, mode = 'walkthrough' }) {
  const isVideo = mode === 'video';
  const url = isVideo ? PROJECT_DATA.videoUrl : PROJECT_DATA.walkthroughUrl;
  const title = isVideo ? 'Project Video' : '360° Virtual Walkthrough';

  return (
    <Modal isOpen={isOpen} title={title} onClose={onClose}>
      {url ? (
        <div style={{ position: 'relative', paddingTop: '56.25%', borderRadius: '10px', overflow: 'hidden' }}>
          <iframe
            src={url}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
          />
        </div>
      ) : (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
          <p style={{ margin: '0 0 0.5rem', color: '#f8fafc', fontWeight: 500 }}>
            {title} Integration Ready
          </p>
          <p style={{ margin: 0, fontSize: '0.875rem' }}>
            Add your {isVideo ? 'videoUrl' : 'walkthroughUrl'} in{' '}
            <code>src/data/projectData.js</code> to display it here.
          </p>
        </div>
      )}
    </Modal>
  );
}
