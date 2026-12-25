import { AlertTriangle } from 'lucide-react';
import Modal from './Modal.jsx';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm deletion',
  message,
  confirmLabel = 'Delete',
  isSubmitting = false,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? undefined : onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting && (
              <span className="spinner spinner-sm spinner-light" aria-hidden="true" />
            )}
            {isSubmitting ? 'Deleting…' : confirmLabel}
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '2.5rem',
            height: '2.5rem',
            borderRadius: '999px',
            backgroundColor: '#fef2f2',
            color: '#dc2626',
            flexShrink: 0,
          }}
        >
          <AlertTriangle size={20} aria-hidden="true" />
        </div>
        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          {message}
        </p>
      </div>
    </Modal>
  );
}
