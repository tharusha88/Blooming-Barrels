import { useId, useLayoutEffect, useRef } from 'react';
import './AdminDialog.css';

/** A modal window. The browser keeps focus inside it, closes it on Escape and returns focus to the opener. */
export default function AdminDialog({ title, onClose, wide = false, children }) {
  const dialog = useRef(null);
  const titleId = useId();

  // A layout effect, so that closing happens while the window is still on the page and focus can go back.
  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  const onCancel = (event) => {
    event.preventDefault();
    onClose();
  };

  return (
    <dialog ref={dialog} className={`admin-dialog ${wide ? 'admin-dialog--wide' : ''}`} aria-labelledby={titleId} onCancel={onCancel}>
      <h2 id={titleId} className="admin-dialog-title">{title}</h2>
      {children}
    </dialog>
  );
}
