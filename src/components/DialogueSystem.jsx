import { useState, useEffect } from 'react';
import VideoPlayer from './VideoPlayer';
import Banner from './Banner';
import Checklist from './Checklist';
import ImageViewer from './ImageViewer';
import { features } from '../config/features';
import './DialogueSystem.css';

const DialogueSystem = ({ dialogues, onChoice, onVideoStart, onVideoEnd, onDialoguesComplete, onDialogueIndexChange }) => {
  const [currentDialogueIndex, setCurrentDialogueIndex] = useState(0);
  const [prevDialogues, setPrevDialogues] = useState(dialogues);

  // Resetta l'indice quando i dialoghi cambiano (es. nuovo capitolo o ramo di scelta)
  if (prevDialogues !== dialogues) {
    setPrevDialogues(dialogues);
    setCurrentDialogueIndex(0);
  }

  useEffect(() => {
    if (onDialogueIndexChange) {
      onDialogueIndexChange(currentDialogueIndex);
    }
  }, [currentDialogueIndex, onDialogueIndexChange]);

  const currentDialogue = dialogues[currentDialogueIndex];

  const showChoices = currentDialogue && currentDialogue.type === 'question';
  const currentVideo = currentDialogue && currentDialogue.type === 'video' && features.videos && currentDialogue.videoPath
    ? currentDialogue.videoPath
    : null;

  useEffect(() => {
    if (currentVideo && onVideoStart) {
      onVideoStart(); // Pause background music when video starts
    }
  }, [currentVideo, onVideoStart]);

  const handleNextDialogue = () => {
    if (currentDialogueIndex < dialogues.length - 1) {
      setCurrentDialogueIndex(currentDialogueIndex + 1);
    } else {
      if (onDialoguesComplete) {
        onDialoguesComplete();
      }
    }
  };

  const handleBackDialogue = () => {
    if (currentDialogueIndex > 0) {
      setCurrentDialogueIndex(currentDialogueIndex - 1);
    }
  };

  const handleChoice = (choice) => {
    if (onChoice) {
      onChoice(choice.next);
    }
  };

  const handleVideoStarted = () => {
    if (onVideoStart) {
      onVideoStart();
    }
  };

  const handleVideoEnded = () => {
    if (onVideoEnd) {
      onVideoEnd();
    }
    handleNextDialogue();
  };

  if (!currentDialogue) {
    return null;
  }

  return (
    <div className="dialogue-container">
      {currentDialogue.type === 'banner' ? (
        <Banner dialogue={currentDialogue} />
      ) : currentDialogue.type === 'checklist' ? (
        <Checklist dialogue={currentDialogue} />
      ) : currentDialogue.type === 'image' && currentDialogue.imagePath ? (
        <ImageViewer dialogue={currentDialogue} />
      ) : (
        <div className={`nes-container is-dark dialogue-text-box${currentDialogue.character ? ' with-title' : ''}`}>
            {currentDialogue.character && <p className="title">{currentDialogue.character}</p>}
            <div className="dialogue-text-scroll">
              <p>{currentDialogue.text || (currentDialogue.type === 'video' ? '🎬 Video non ancora disponibile.' : currentDialogue.type === 'image' ? '📷 Foto non ancora disponibile.' : '')}</p>
            </div>
        </div>
      )}

      {currentVideo && (
        <VideoPlayer
          videoPath={currentVideo}
          onStart={handleVideoStarted}
          onEnded={handleVideoEnded}
        />
      )}

      {showChoices && currentDialogue.choices && (
        <div className="choices-container">
          {currentDialogue.choices.map((choice, index) => (
            <button
              key={index}
              className="nes-btn is-success"
              onClick={() => handleChoice(choice)}
            >
              {choice.text}
            </button>
          ))}
        </div>
      )}

      {!showChoices && !currentVideo && (
        <div className="dialogue-nav-buttons">
          <button
            className={`nes-btn is-indietro${currentDialogueIndex === 0 ? ' is-disabled' : ''}`}
            onClick={handleBackDialogue}
            disabled={currentDialogueIndex === 0}
          >
            Indietro
          </button>
          <button
            className="nes-btn is-primary"
            onClick={handleNextDialogue}
          >
            Avanti
          </button>
        </div>
        )}
    </div>
  );
};

export default DialogueSystem;
