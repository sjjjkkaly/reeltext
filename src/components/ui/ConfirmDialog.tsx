import { useEffect, useId, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const result = dialog.returnValue;
    dialog.returnValue = '';
    if (result === 'confirm') {
      onConfirm();
    } else {
      onCancel();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={handleClose}
      className="rt-dialog m-auto w-[min(92vw,26rem)] rounded-2xl border border-[#A78BFA]/30 bg-[#100B19] p-6 text-white shadow-2xl"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-300 border border-red-500/30">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h1 id={titleId} className="text-lg font-bold text-white">
            {title}
          </h1>
          <p id={descId} className="mt-1.5 text-sm leading-relaxed text-[#D4D4D8]">
            {description}
          </p>
        </div>
      </div>

      <form method="dialog" className="mt-6 flex items-center justify-end gap-3">
        <Button type="submit" value="cancel" variant="secondary" autoFocus>
          {cancelLabel}
        </Button>
        <Button
          type="submit"
          value="confirm"
          className="bg-red-600 hover:bg-red-500 from-red-600 via-red-600 to-red-700 shadow-none"
        >
          {confirmLabel}
        </Button>
      </form>
    </dialog>
  );
}
