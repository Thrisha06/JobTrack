import { STATUS_COLORS } from '../../utils/constants.js';

export default function StatusBadge({ status }) {
  const palette = STATUS_COLORS[status] || {
    color: '#64748b',
    bg: '#f1f5f9',
    text: '#334155',
    border: '#cbd5e1',
  };

  return (
    <span
      className="status-badge"
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        borderColor: palette.border,
      }}
    >
      <span
        className="status-badge-dot"
        style={{ backgroundColor: palette.color }}
        aria-hidden="true"
      />
      {status}
    </span>
  );
}
