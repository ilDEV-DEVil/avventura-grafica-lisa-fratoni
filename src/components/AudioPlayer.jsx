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

    if (shouldPlay) {
      audioElement.play().catch((error) => {
        console.log('Autoplay prevented for audio:', error);
      });
    } else {
      audioElement.pause();
    }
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
