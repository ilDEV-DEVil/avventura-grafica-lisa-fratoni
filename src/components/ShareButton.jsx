import { useState } from 'react';
import QRCode from 'qrcode';
import gameConfig from '../config/story.json';
import './ShareButton.css';

const ShareButton = ({ className = '' }) => {
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [copyState, setCopyState] = useState('idle'); // 'idle' | 'copied' | 'error'

  const shareUrl = window.location.href;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: gameConfig.title, url: shareUrl });
      } catch {
        // utente ha annullato lo sheet nativo, nessuna azione necessaria
      }
      return;
    }

    const dataUrl = await QRCode.toDataURL(shareUrl, {
      color: { dark: '#209ceeff', light: '#ffffffff' },
    });
    setQrDataUrl(dataUrl);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyState('copied');
    } catch {
      setCopyState('error');
    }
    setTimeout(() => setCopyState('idle'), 2000);
  };

  const handleClose = () => {
    setQrDataUrl(null);
    setCopyState('idle');
  };

  const copyLabel = { idle: 'Copia link', copied: 'Copiato!', error: 'Copia non riuscita' }[copyState];

  return (
    <>
      <button className={`nes-btn ${className}`.trim()} onClick={handleShare}>
        Condividi
      </button>

      {qrDataUrl && (
        <div className="share-overlay">
          <div className="share-frame nes-container is-dark">
            <img src={qrDataUrl} alt="QR code del link dell'avventura" className="share-qr" />
            <p className="share-url">{shareUrl}</p>
            <div className="share-actions">
              <button className="nes-btn is-primary" onClick={handleCopyLink}>
                {copyLabel}
              </button>
              <button className="nes-btn" onClick={handleClose}>
                Chiudi
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ShareButton;
