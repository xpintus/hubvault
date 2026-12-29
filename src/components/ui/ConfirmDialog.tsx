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
          <button className="btn px-4 py-2 text-[#F5F3FF] bg-white/[0.08] border border-white/15 hover:bg-white/[0.14] active:scale-[0.97]" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </button>
          <button
            className={`btn px-4 py-2 active:scale-[0.97] ${danger ? 'bg-[#F87171]/90 text-[#170F35] hover:bg-[#F87171] focus:ring-[#F87171]/40' : 'bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] text-[#170F35] hover:brightness-110 focus:ring-[#22D3EE]/35 shadow-glow'}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Processing…' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex gap-4">
        <div className={`shrink-0 rounded-xl p-3 ${danger ? 'bg-[#F87171]/15 text-[#F87171] ring-1 ring-inset ring-[#F87171]/30' : 'bg-[#FBBF24]/15 text-[#FBBF24] ring-1 ring-inset ring-[#FBBF24]/30'}`}>
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="text-sm text-[#C0B8E0] leading-relaxed pt-1.5">{message}</p>
      </div>
    </Modal>
  );
}
