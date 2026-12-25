import { Link } from 'react-router-dom';

export default function StatCard({
  label,
  value,
  meta,
  icon: Icon,
  iconBg,
  iconColor,
  to,
}) {
  const content = (
    <>
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <span
            className="stat-icon"
            style={{ backgroundColor: iconBg, color: iconColor }}
            aria-hidden="true"
          >
            <Icon size={18} />
          </span>
        )}
      </div>
      <div className="stat-value tabular-nums">{value}</div>
      {meta && <div className="stat-meta">{meta}</div>}
    </>
  );

  if (to) {
    return (
      <Link to={to} className="stat-card">
        {content}
      </Link>
    );
  }

  return <div className="stat-card">{content}</div>;
}
