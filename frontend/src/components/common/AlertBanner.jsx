import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function AlertBanner({ variant = 'error', message, action }) {
  if (!message) return null;

  const isError = variant === 'error';

  return (
    <div
      className={`alert ${isError ? 'alert-error' : 'alert-success'}`}
      role={isError ? 'alert' : 'status'}
    >
      <div className="alert-content">
        {isError ? (
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '0.1rem' }} aria-hidden="true" />
        ) : (
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '0.1rem' }} aria-hidden="true" />
        )}
        <span>{message}</span>
      </div>
      {action}
    </div>
  );
}
