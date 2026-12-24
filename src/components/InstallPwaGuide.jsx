import { useEffect, useState } from 'react';
import './InstallPwaGuide.css';

const MOBILE_BREAKPOINT = '(max-width: 768px)';
const STANDALONE_QUERY = '(display-mode: standalone)';

const IOS_STEPS = [
  { text: 'Tocca il pulsante "•••" (o l\'icona Condividi) nella barra di Safari.', image: '' },
  { text: 'Tocca "Condividi" nel menu che si apre.', image: '' },
  { text: 'Nel foglio di condivisione, tocca "Visualizza altro" se non vedi subito l\'opzione.', image: '' },
  { text: 'Tocca "Aggiungi alla schermata Home".', image: '' },
  { text: 'Conferma toccando "Aggiungi" in alto a destra.', image: '' },
];

const ANDROID_STEPS = [
  { text: 'Tocca il menu "⋮" in alto a destra in Chrome.', image: '' },
  { text: 'Tocca "Installa app" (o "Aggiungi a schermata Home").', image: '' },
  { text: 'Conferma toccando "Installa" nel popup che appare.', image: '' },
];

const getIsStandalone = () =>
  window.matchMedia(STANDALONE_QUERY).matches || window.navigator.standalone === true;

const InstallPwaGuide = () => {
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => window.matchMedia(MOBILE_BREAKPOINT).matches
  );
  const [isStandalone, setIsStandalone] = useState(getIsStandalone);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(MOBILE_BREAKPOINT);
    const handleChange = (event) => setIsMobileViewport(event.matches);
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const handleInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('appinstalled', handleInstalled);
    return () => window.removeEventListener('appinstalled', handleInstalled);
  }, []);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const userAgent = window.navigator.userAgent;
  const isIOS =
    /iPad|iPhone|iPod/.test(userAgent) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  const isAndroid = /Android/.test(userAgent);

  if (!isMobileViewport || isStandalone || (!isIOS && !isAndroid)) {
    return null;
  }

  const handleClick = async () => {
    if (isAndroid && deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      return;
    }
    setShowGuide(true);
  };

  const steps = isIOS ? IOS_STEPS : ANDROID_STEPS;

  return (
    <>
      <button className="nes-btn" onClick={handleClick}>
        📲 Installa l'app
      </button>

      {showGuide && (
        <div className="install-guide-overlay">
          <div className="install-guide-frame nes-container is-dark">
            <p className="install-guide-title">Come installare l'app</p>
            <ol className="install-guide-steps">
              {steps.map((step, index) => (
                <li key={index} className="install-guide-step">
                  {step.image && (
                    <img src={step.image} alt="" className="install-guide-step-image" />
                  )}
                  <span>{index + 1}. {step.text}</span>
                </li>
              ))}
            </ol>
            <button className="nes-btn" onClick={() => setShowGuide(false)}>
              Chiudi
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default InstallPwaGuide;
