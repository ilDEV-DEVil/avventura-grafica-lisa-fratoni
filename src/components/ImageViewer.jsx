import { useEffect, useRef } from 'react';
import { withBase } from '../utils/assetPath';
import './ImageViewer.css';

const ImageViewer = ({ dialogue }) => {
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
    <div className="image-viewer-overlay">
      <dialog ref={dialogRef} className="nes-dialog is-dark is-rounded image-viewer-dialog">
        <img src={withBase(dialogue.imagePath)} alt={dialogue.text || 'Foto'} className="image-viewer-photo" />
        {dialogue.text && <p className="image-viewer-caption">{dialogue.text}</p>}
      </dialog>
    </div>
  );
};

export default ImageViewer;
