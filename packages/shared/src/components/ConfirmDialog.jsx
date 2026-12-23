import { useEffect, useRef } from 'react';
import { useAction } from '../lib/useAction.js';
import Button from './Button.jsx';
import Message from './Message.jsx';

// Asks before something that can't be undone. Closes itself when `onConfirm` succeeds.
export default function ConfirmDialog({
  title,
  children,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onClose,
}) {
  const dialog = useRef(null);
  const confirm = useAction(async () => {
    await onConfirm();
    onClose();
  });

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="confirm-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-line bg-surface p-6 text-ink shadow-lg backdrop:bg-ink/50"
    >
      <div className="flex flex-col gap-4">
        <h2 id="confirm-title" className="text-xl font-semibold">
          {title}
        </h2>
        <p className="text-sm text-muted">{children}</p>
        <Message>{confirm.error}</Message>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button variant="danger" onClick={confirm.run} disabled={confirm.busy}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
