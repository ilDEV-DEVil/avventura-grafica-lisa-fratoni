import { useEffect, useRef } from 'react';
import './Banner.css';

const Banner = ({ dialogue }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.show();
    }
    return () => {
      if (dialog && dialog.open) {
        dialog.close();
      }
    };
  }, [dialogue]);

  return (
    <div className="banner-overlay">
      <dialog ref={dialogRef} className={`nes-dialog is-dark is-rounded banner-dialog is-${dialogue.variant || 'success'}`}>
        <p className="banner-text">{dialogue.text}</p>
      </dialog>
    </div>
  );
};

export default Banner;
