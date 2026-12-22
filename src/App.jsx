import { useState, useEffect } from 'react';
import GameContainer from './components/GameContainer';
import HomePage from './components/HomePage';
import EndScreen from './components/EndScreen';
import MobileBlocked from './components/MobileBlocked';
import { features } from './config/features';
import gameConfig from './config/story.json';
import './App.css';

const MOBILE_BREAKPOINT = '(max-width: 768px)';

function App() {
  const [screen, setScreen] = useState('home');
  const [startChapter, setStartChapter] = useState(0);
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => window.matchMedia(MOBILE_BREAKPOINT).matches
  );

  useEffect(() => {
    document.title = gameConfig.title;
  }, []);

  useEffect(() => {
    const mql = window.matchMedia(MOBILE_BREAKPOINT);
    const handleChange = (event) => setIsMobileViewport(event.matches);
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  const handleStartGame = () => {
    setStartChapter(0);
    setScreen('game');
  };

  const handleStartFromChapter = (chapterIndex) => {
    setStartChapter(chapterIndex);
    setScreen('game');
  };

  const handleBackToHome = () => {
    setScreen('home');
  };

  const handleGameComplete = () => {
    setScreen('end');
  };

  const blockMobile = !features.mobileView && isMobileViewport;

  return (
    <div className="App">
      {blockMobile ? (
        <MobileBlocked />
      ) : screen === 'home' ? (
        <HomePage onStartGame={handleStartGame} onStartFromChapter={handleStartFromChapter} />
      ) : screen === 'game' ? (
        <GameContainer
          onBackToHome={handleBackToHome}
          onGameComplete={handleGameComplete}
          initialChapter={startChapter}
        />
      ) : (
        <EndScreen onBackToHome={handleBackToHome} />
      )}
    </div>
  );
}

export default App;
