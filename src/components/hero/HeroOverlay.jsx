import { useNavigate } from 'react-router-dom';
import './HeroOverlay.css';

export function HeroOverlay() {
  const navigate = useNavigate();

  return (
    <section className="hero-overlay">
      <img src="/Logo.webp" alt="Project Logo" className="hero-logo" />
      <h1 className="hero-title">
        Live Green,
        <br />
        Live Grand
      </h1>
      <button
        type="button"
        className="hero-explore-btn"
        onClick={() => navigate('/map')}
      >
        Explore Now
      </button>
    </section>
  );
}
