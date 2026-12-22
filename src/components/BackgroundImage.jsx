import { withBase } from '../utils/assetPath';
import './BackgroundImage.css';

const MOBILE_BREAKPOINT = '(max-width: 768px)';

const BackgroundImage = ({ backgroundImage }) => {
  if (!backgroundImage) return null;

  const isResponsive = typeof backgroundImage === 'object';
  const desktopSrc = withBase(isResponsive ? backgroundImage.desktop : backgroundImage);
  const mobileSrc = withBase(isResponsive ? backgroundImage.mobile : null);
  const fallbackSrc = desktopSrc || mobileSrc;

  if (!fallbackSrc) return null;

  return (
    <div className="background-image">
      <picture>
        {mobileSrc && <source media={MOBILE_BREAKPOINT} srcSet={mobileSrc} />}
        <img
          src={fallbackSrc}
          alt="Background"
          className="bg-img"
        />
      </picture>
    </div>
  );
};

export default BackgroundImage;
