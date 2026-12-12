import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * Manages background audio playback, attempting autoplay and
 * falling back to starting on first user interaction if blocked.
 * @param {string} audioUrl
 */
export function useAudio(audioUrl) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(Boolean(audioUrl));

  useEffect(() => {
    if (!audioUrl) return undefined;
    const audio = new Audio(audioUrl);
    audio.loop = true;
    audio.volume = 0.3;
    audioRef.current = audio;

    const tryPlay = () => {
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          window.removeEventListener('pointerdown', tryPlay);
          window.removeEventListener('keydown', tryPlay);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    };

    tryPlay();
    window.addEventListener('pointerdown', tryPlay, { once: true });
    window.addEventListener('keydown', tryPlay, { once: true });

    return () => {
      window.removeEventListener('pointerdown', tryPlay);
      window.removeEventListener('keydown', tryPlay);
      audio.pause();
      audioRef.current = null;
    };
  }, [audioUrl]);

  const toggleAudio = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, []);

  return { isPlaying, toggleAudio, hasAudio: Boolean(audioUrl) };
}
