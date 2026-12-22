import { useEffect, useRef } from 'react';
import { withBase } from '../utils/assetPath';
import './AudioPlayer.css';

const AudioPlayer = ({ musicPath, shouldPlay, volume = 0.3 }) => {
  const audioRef = useRef(null);
  const resolvedPath = withBase(musicPath);

  useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement || !resolvedPath) {
      return;
    }

    audioElement.volume = volume;

    // In pausa anche quando la scheda/app passa in background (cambio tab su
    // desktop, uscita dalla scheda Safari o dalla web app su mobile), non solo
    // in base a shouldPlay: riprende da sola al ritorno in primo piano, se
    // shouldPlay è ancora vero.
    const sync = () => {
      if (shouldPlay && !document.hidden) {
        audioElement.play().catch((error) => {
          console.log('Autoplay prevented for audio:', error);
        });
      } else {
        audioElement.pause();
      }
    };

    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [resolvedPath, shouldPlay, volume]);

  if (!resolvedPath) return null;

  return (
    <div className="audio-player">
      <audio
        ref={audioRef}
        preload="auto"
        loop
      >
        <source src={resolvedPath} type="audio/mpeg" />
        <source src={resolvedPath} type="audio/wav" />
        Il tuo browser non supporta l'elemento audio.
      </audio>
    </div>
  );
};

export default AudioPlayer;
