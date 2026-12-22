import { withBase } from '../utils/assetPath';
import './CharacterIcon.css';

const CharacterIcon = ({ characterName, characterImage }) => {
  return (
    <div className="character-icon">
      {characterImage ? (
        <img
          src={withBase(characterImage)}
          alt={characterName || 'Personaggio'}
          className="character-image"
          decoding="async"
        />
      ) : (
        <div className="character-icon-text">
          {characterName}
        </div>
      )}
    </div>
  );
};

export default CharacterIcon;