import { useState } from 'react';
import { PieChart } from 'lucide-react';
import { STATUS_COLORS } from '../../utils/constants.js';
import EmptyState from '../common/EmptyState.jsx';

export default function StatusDistributionChart({ distribution = [], total = 0 }) {
  const [activeStatus, setActiveStatus] = useState(null);

  const radius = 72;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const segments = distribution
    .filter((item) => item.count > 0)
    .map((item) => {
      const fraction = total > 0 ? item.count / total : 0;
      const segmentLength = fraction * circumference;
      const segment = {
        ...item,
        color: STATUS_COLORS[item.status]?.color || '#64748b',
        dasharray: `${segmentLength} ${circumference - segmentLength}`,
        dashoffset: -cumulativeOffset,
      };
      cumulativeOffset += segmentLength;
      return segment;
    });

  const activeItem = activeStatus
    ? distribution.find((item) => item.status === activeStatus)
    : null;

  return (
    <section className="card" aria-labelledby="status-chart-title">
      <div className="card-header">
        <div>
          <h2 id="status-chart-title" className="card-title">
            Status Distribution
          </h2>
          <p className="card-subtitle">Breakdown across application stages</p>
        </div>
      </div>
      <div className="card-body">
        {total === 0 ? (
          <EmptyState
            icon={PieChart}
            title="No distribution data yet"
            description="Add your first job application to visualize how your pipeline is distributed."
          />
        ) : (
          <div className="donut-layout">
            <div className="donut-svg-wrap">
              <svg
                viewBox="0 0 196 196"
                width="196"
                height="196"
                role="img"
                aria-label={`Application status distribution across ${total} total applications`}
              >
                <circle
                  cx="98"
                  cy="98"
                  r={radius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth={strokeWidth}
                />
                <g transform="rotate(-90 98 98)">
                  {segments.map((seg) => {
                    const isActive = activeStatus === seg.status;
                    return (
                      <circle
                        key={seg.status}
                        cx="98"
                        cy="98"
                        r={radius}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth={isActive ? strokeWidth + 5 : strokeWidth}
                        strokeDasharray={seg.dasharray}
                        strokeDashoffset={seg.dashoffset}
                        style={{
                          transition: 'stroke-width 0.18s ease, opacity 0.18s ease',
                          opacity:
                            activeStatus && activeStatus !== seg.status ? 0.35 : 1,
                          cursor: 'pointer',
                        }}
                        onMouseEnter={() => setActiveStatus(seg.status)}
                        onMouseLeave={() => setActiveStatus(null)}
                      />
                    );
                  })}
                </g>
              </svg>
              <div className="donut-center">
                <span className="donut-center-value tabular-nums">
                  {activeItem ? activeItem.count : total}
                </span>
                <span className="donut-center-label">
                  {activeItem ? activeItem.status : 'Total'}
                </span>
              </div>
            </div>

            <ul className="donut-legend">
              {distribution.map((item) => {
                const color = STATUS_COLORS[item.status]?.color || '#64748b';
                const isActive = activeStatus === item.status;
                return (
                  <li
                    key={item.status}
                    className={`donut-legend-item ${isActive ? 'active' : ''}`}
                    onMouseEnter={() => setActiveStatus(item.status)}
                    onMouseLeave={() => setActiveStatus(null)}
                  >
                    <span className="legend-left">
                      <span
                        className="legend-dot"
                        style={{ backgroundColor: color }}
                        aria-hidden="true"
                      />
                      <span>{item.status}</span>
                    </span>
                    <span className="legend-right tabular-nums">
                      <span className="legend-count">{item.count}</span>
                      <span className="legend-pct">{item.percentage}%</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
