import { useState } from 'react';
import BackgroundImage from './BackgroundImage';
import ShareButton from './ShareButton';
import InstallPwaGuide from './InstallPwaGuide';
import gameConfig from '../config/story.json';
import { features } from '../config/features';
import './HomePage.css';

const HomePage = ({ onStartGame, onStartFromChapter }) => {
  const [showChapters, setShowChapters] = useState(false);

  return (
    <div className="home-container">
      <BackgroundImage backgroundImage={gameConfig.homeBackground} />

      {showChapters && (
        <button
          className="nes-btn back-home-btn"
          onClick={() => setShowChapters(false)}
        >
          Torna alla home
        </button>
      )}

      <div className="start-screen">
        {!showChapters && (
          <>
            <div className="title-group">
              <div className="title-box">
                <h1 className="main-title">{gameConfig.title}</h1>
              </div>
              <div className="title-box">
                <h2 className="subtitle">{gameConfig.subtitle}</h2>
              </div>
            </div>
            <button className="nes-btn is-primary" onClick={onStartGame}>
              Inizia l'avventura
            </button>
            {features.chapterSelection && (
              <button
                className="nes-btn"
                onClick={() => setShowChapters(true)}
              >
                Capitoli
              </button>
            )}
            <ShareButton />
            {features.mobileView && <InstallPwaGuide />}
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
          </>
        )}

        {showChapters && (
          <div className="chapter-list">
            {gameConfig.chapters
              .map((chapter, index) => ({ chapter, index }))
              .filter(({ chapter }) => chapter.selectable !== false)
              .map(({ chapter, index }) => (
                <button
                  key={chapter.id}
                  className="nes-btn is-success chapter-list-item"
                  onClick={() => onStartFromChapter(index)}
                >
                  {chapter.title}
                </button>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
