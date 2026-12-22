import { useEffect, useRef } from 'react';
import './Checklist.css';

const STATUS_ICON = {
  pending: '⬜',
  done: '✅',
  failed: '❌',
  unknown: '❓',
};

const Checklist = ({ dialogue }) => {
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
      <dialog ref={dialogRef} className="nes-dialog is-dark is-rounded checklist-dialog">
        <p className="title">{dialogue.title}</p>
        {dialogue.text && <p className="checklist-text">{dialogue.text}</p>}
        <ul className="checklist-items">
          {dialogue.items.map((item, index) => (
            <li key={index}>
              <span className="checklist-icon">{item.status ? STATUS_ICON[item.status] : '•'}</span>
              {item.text}
            </li>
          ))}
        </ul>
      </dialog>
    </div>
  );
};

export default Checklist;
