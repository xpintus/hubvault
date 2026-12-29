import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  loading?: boolean;
}

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button className="btn px-4 py-2 text-[#0A0A0A] bg-white border border-[#D4D4D8] hover:bg-[#F5F7FB] active:scale-[0.98]" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </button>
          <button
            className={`btn px-4 py-2 text-white active:scale-[0.98] ${danger ? 'bg-[#DC2626] hover:bg-[#B91C1C] focus:ring-[#DC2626]/30' : 'bg-[#2563EB] hover:bg-[#1D4ED8] focus:ring-[#2563EB]/30 shadow-sm'}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Processing…' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex gap-4">
        <div className={`shrink-0 rounded-xl p-3 ${danger ? 'bg-[#DC2626]/10 text-[#DC2626] ring-1 ring-inset ring-[#DC2626]/20' : 'bg-[#B45309]/10 text-[#B45309] ring-1 ring-inset ring-[#B45309]/20'}`}>
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="text-sm text-[#52525B] leading-relaxed pt-1.5">{message}</p>
      </div>
    </Modal>
  );
}
