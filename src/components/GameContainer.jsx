import { useState, useEffect } from 'react';
import CharacterIcon from './CharacterIcon';
import ItemIcon from './ItemIcon';
import DialogueSystem from './DialogueSystem';
import AudioPlayer from './AudioPlayer';
import BackgroundImage from './BackgroundImage';
import gameConfig from '../config/story.json';
import { withBase } from '../utils/assetPath';
import './GameContainer.css';

const GameContainer = ({ onBackToHome, onGameComplete, initialChapter = 0 }) => {
  const [currentChapter, setCurrentChapter] = useState(initialChapter);
  const [prevChapter, setPrevChapter] = useState(initialChapter);
  const [choiceDialogues, setChoiceDialogues] = useState(null);
  const [currentDialogueIndex, setCurrentDialogueIndex] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  // Precarica tutti i ritratti dei personaggi non appena si entra in partita, così
  // il cambio personaggio a ogni battuta non aspetta mai un download a freddo.
  useEffect(() => {
    Object.values(gameConfig.characters).forEach(({ image }) => {
      if (image) {
        const preload = new Image();
        preload.src = withBase(image);
      }
    });
  }, []);

  const chapter = gameConfig.chapters[currentChapter];
  const currentDialogues = choiceDialogues ?? chapter.dialogues;
  const currentDialogue = currentDialogues[currentDialogueIndex] || null;
  const currentCharacter = currentDialogue ? gameConfig.characters[currentDialogue.character] : null;
  const currentItem = currentDialogue && currentDialogue.item ? gameConfig.items[currentDialogue.item] : null;

  // Torna ai dialoghi normali del capitolo quando si cambia capitolo
  // (es. dopo aver preso un ramo di scelta nel capitolo precedente)
  if (prevChapter !== currentChapter) {
    setPrevChapter(currentChapter);
    setChoiceDialogues(null);
  }

  const handleChoice = (choiceKey) => {
    if (chapter.choices && chapter.choices[choiceKey]) {
      setChoiceDialogues(chapter.choices[choiceKey]);
    }
  };

  const handleVideoStart = () => {
    setIsVideoPlaying(true);
  };

  const handleVideoEnd = () => {
    setIsVideoPlaying(false);
  };

  const handleNextChapter = () => {
    if (currentChapter < gameConfig.chapters.length - 1) {
      setCurrentChapter(currentChapter + 1);
    } else {
      onGameComplete();
    }
  };

  const handleDialoguesComplete = () => {
    handleNextChapter();
  };

  const updateDialogueIndex = (index) => {
    setCurrentDialogueIndex(index);
  };

  return (
    <div className="game-container">
      <BackgroundImage backgroundImage={chapter.background} />

      <button
        className="nes-btn back-home-btn"
        onClick={onBackToHome}
      >
        Torna alla home
      </button>

      <div className="game-ui">
        <div className="chapter-indicator">
          {chapter.title}
        </div>

        <div className="character-display-area">
          {currentItem ? (
            <ItemIcon item={currentItem} />
          ) : currentDialogue && currentDialogue.character ? (
            <CharacterIcon
              characterName={currentCharacter ? currentCharacter.name : "Personaggio Principale"}
              characterImage={currentCharacter ? currentCharacter.image : null}
            />
          ) : null}
        </div>

        <DialogueSystem
          dialogues={currentDialogues}
          onChoice={handleChoice}
          onVideoStart={handleVideoStart}
          onVideoEnd={handleVideoEnd}
          onDialoguesComplete={handleDialoguesComplete}
          onDialogueIndexChange={updateDialogueIndex}
        />
      </div>

      <AudioPlayer
        musicPath={gameConfig.backgroundMusic}
        shouldPlay={!isVideoPlaying}
        volume={0.3}
      />
    </div>
  );
};

export default GameContainer;
