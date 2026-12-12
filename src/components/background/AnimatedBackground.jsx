import { BACKGROUND_IMAGES } from '../../constants/animationConfig';
import { useBackgroundAnimation } from '../../hooks/useBackgroundAnimation';
import { BackgroundImage } from './BackgroundImage';
import './AnimatedBackground.css';

/**
 * Full-viewport animated background recreating the Hero Homes
 * Ken Burns zoom + crossfade transition.
 */
export function AnimatedBackground() {
  const activeIndex = useBackgroundAnimation(BACKGROUND_IMAGES.length);

  return (
    <div className="bg-slider-container" aria-hidden="true">
      {BACKGROUND_IMAGES.map((image, index) => (
        <BackgroundImage
          key={image.id}
          src={image.src}
          isActive={index === activeIndex}
        />
      ))}
    </div>
  );
}
