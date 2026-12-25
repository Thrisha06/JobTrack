export default function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="loading-inline" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
