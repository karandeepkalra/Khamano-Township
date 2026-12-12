import { useState } from 'react';
import { GALLERY_IMAGES } from '../../data/galleryData';

export function GalleryModal({ isOpen, onClose }) {
  const [index, setIndex] = useState(0);

  if (!isOpen) return null;

  const current = GALLERY_IMAGES[index];
  const handlePrev = () =>
    setIndex((prev) => (prev - 1 + GALLERY_IMAGES.length) % GALLERY_IMAGES.length);
  const handleNext = () =>
    setIndex((prev) => (prev + 1) % GALLERY_IMAGES.length);

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(0, 0, 0, 0.85)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close gallery"
        style={{
          position: 'fixed',
          top: '16px',
          right: '16px',
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          background: '#ffffff',
          color: '#0f172a',
          border: 'none',
          fontSize: '1rem',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        ✕
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          maxWidth: '900px',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous image"
          style={{
            position: 'fixed',
            left: '20px',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: '#ffffff',
            color: '#0f172a',
            border: 'none',
            fontSize: '1.125rem',
            cursor: 'pointer',
          }}
        >
          ‹
        </button>

        <img
          src={current.src}
          alt={current.title}
          style={{
            maxWidth: '100%',
            maxHeight: '72vh',
            objectFit: 'contain',
            borderRadius: '6px',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
          }}
        />

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next image"
          style={{
            position: 'fixed',
            right: '20px',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: '#ffffff',
            color: '#0f172a',
            border: 'none',
            fontSize: '1.125rem',
            cursor: 'pointer',
          }}
        >
          ›
        </button>
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'fixed',
          bottom: '18px',
          display: 'flex',
          gap: '8px',
          padding: '6px 10px',
          background: 'rgba(15, 23, 42, 0.85)',
          borderRadius: '8px',
        }}
      >
        {GALLERY_IMAGES.map((img, i) => (
          <img
            key={img.id}
            src={img.src}
            alt={img.title}
            onClick={() => setIndex(i)}
            style={{
              width: '64px',
              height: '44px',
              objectFit: 'cover',
              borderRadius: '4px',
              cursor: 'pointer',
              border: i === index ? '2px solid #ffffff' : '2px solid transparent',
              opacity: i === index ? 1 : 0.6,
            }}
          />
        ))}
      </div>
    </div>
  );
}
