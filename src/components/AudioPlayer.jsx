import { useEffect, useRef } from 'react';
import './AudioPlayer.css';

const AudioPlayer = ({ musicPath, shouldPlay, volume = 0.3 }) => {
  const audioRef = useRef(null);

  useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement || !musicPath) {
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
  }, [musicPath, shouldPlay, volume]);

  if (!musicPath) return null;

  return (
    <div className="audio-player">
      <audio
        ref={audioRef}
        preload="auto"
        loop
      >
        <source src={musicPath} type="audio/mpeg" />
        <source src={musicPath} type="audio/wav" />
        Il tuo browser non supporta l'elemento audio.
      </audio>
    </div>
  );
};

export default AudioPlayer;
