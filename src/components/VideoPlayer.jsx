import { useRef, useEffect } from 'react';
import { withBase } from '../utils/assetPath';
import './VideoPlayer.css';

const VideoPlayer = ({ videoPath, onStart, onEnded }) => {
  const videoRef = useRef(null);
  const resolvedPath = withBase(videoPath);

  useEffect(() => {
    const videoElement = videoRef.current;
    if (videoElement) {
      const handleEnded = () => {
        // Esce dal fullscreen nativo se l'utente l'aveva attivato manualmente
        if (document.fullscreenElement) {
          document.exitFullscreen();
        }
        if (onEnded) {
          onEnded();
        }
      };

      const handleError = () => {
        // Video non caricabile (path sbagliato, file mancante...): non blocchiamo
        // il giocatore, avanziamo come se il video fosse finito.
        console.error('Impossibile caricare il video:', resolvedPath);
        handleEnded();
      };

      videoElement.addEventListener('ended', handleEnded);
      videoElement.addEventListener('error', handleError);

      videoElement.play()
        .then(() => {
          if (onStart) {
            onStart();
          }
        })
        .catch((error) => {
          console.log('Autoplay prevented:', error);
        });

      return () => {
        videoElement.removeEventListener('ended', handleEnded);
        videoElement.removeEventListener('error', handleError);
      };
    }
  }, [onEnded, onStart, resolvedPath]);

  return (
    <div className="video-overlay">
      <div className="video-frame nes-container is-dark">
        <video
          ref={videoRef}
          src={resolvedPath}
          controls
          playsInline
          webkit-playsinline="true"
        >
          Il tuo browser non supporta il tag video.
        </video>
      </div>
    </div>
  );
};

export default VideoPlayer;
