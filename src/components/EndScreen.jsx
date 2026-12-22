import { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import BackgroundImage from './BackgroundImage';
import ShareButton from './ShareButton';
import gameConfig from '../config/story.json';
import './EndScreen.css';

const EndScreen = ({ onBackToHome }) => {
  const [qrDataUrl, setQrDataUrl] = useState(null);

  useEffect(() => {
    QRCode.toDataURL(window.location.href, {
      color: { dark: '#209ceeff', light: '#ffffffff' },
    }).then(setQrDataUrl);
  }, []);

  return (
    <div className="end-container">
      <BackgroundImage backgroundImage={gameConfig.homeBackground} />
      <div className="end-screen">
        <div className="title-box">
          <h1 className="end-message">Hai completato l'avventura!</h1>
        </div>

        <ShareButton className="is-primary" />

        {gameConfig.landingPageUrl && (
          <a
            href={gameConfig.landingPageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="nes-btn is-warning landing-page-btn"
          >
            Visita il sito
          </a>
        )}

        {qrDataUrl && (
          <img src={qrDataUrl} alt="QR code del link dell'avventura" className="end-qr" />
        )}

        <button className="nes-btn back-home-btn-static" onClick={onBackToHome}>
          Torna alla home
        </button>
      </div>
    </div>
  );
};

export default EndScreen;
