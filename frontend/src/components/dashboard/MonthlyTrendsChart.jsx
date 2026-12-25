import { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import EmptyState from '../common/EmptyState.jsx';

export default function MonthlyTrendsChart({ trends = [] }) {
  const [hoveredKey, setHoveredKey] = useState(null);

  const chartHeight = 220;
  const paddingTop = 26;
  const paddingBottom = 38;
  const paddingLeft = 36;
  const paddingRight = 18;
  const usableHeight = chartHeight - paddingTop - paddingBottom;

  const minBarSlot = 68;
  const viewWidth = Math.max(480, trends.length * minBarSlot + paddingLeft + paddingRight);
  const usableWidth = viewWidth - paddingLeft - paddingRight;

  const maxCount = Math.max(...trends.map((item) => item.count), 1);
  const yMax = maxCount <= 4 ? 4 : Math.ceil(maxCount / 2) * 2;
  const yTicks = [0, yMax / 2, yMax].map((tick) => Math.round(tick));
  const uniqueTicks = [...new Set(yTicks)];

  const hoveredItem = hoveredKey
    ? trends.find((item) => item.monthKey === hoveredKey)
    : null;

  return (
    <section className="card" aria-labelledby="trends-chart-title">
      <div className="card-header">
        <div>
          <h2 id="trends-chart-title" className="card-title">
            Monthly Application Trends
          </h2>
          <p className="card-subtitle">Number of applications by month</p>
        </div>
      </div>
      <div className="card-body">
        {trends.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No monthly trend data yet"
            description="As you log applications over time, your monthly activity will appear here."
          />
        ) : (
          <div className="trend-chart-container">
            {hoveredItem && (
              <div className="trend-tooltip tabular-nums" role="status">
                <strong>{hoveredItem.label}</strong>: {hoveredItem.count}{' '}
                {hoveredItem.count === 1 ? 'application' : 'applications'}
              </div>
            )}
            <svg
              className="trend-chart-svg"
              viewBox={`0 0 ${viewWidth} ${chartHeight}`}
              role="img"
              aria-label="Bar chart showing monthly job application trends"
            >
              {/* Horizontal gridlines & Y-axis labels */}
              {uniqueTicks.map((tick) => {
                const y = paddingTop + usableHeight - (tick / yMax) * usableHeight;
                return (
                  <g key={tick}>
                    <line
                      x1={paddingLeft}
                      y1={y}
                      x2={viewWidth - paddingRight}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray={tick === 0 ? undefined : '4 4'}
                    />
                    <text
                      x={paddingLeft - 10}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="#64748b"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {/* Bars */}
              {trends.map((item, index) => {
                const slotWidth = usableWidth / trends.length;
                const barWidth = Math.min(44, Math.max(18, slotWidth * 0.56));
                const x = paddingLeft + index * slotWidth + (slotWidth - barWidth) / 2;
                const barHeight = Math.max(4, (item.count / yMax) * usableHeight);
                const y = paddingTop + usableHeight - barHeight;
                const isHovered = hoveredKey === item.monthKey;

                return (
                  <g
                    key={item.monthKey}
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredKey(item.monthKey)}
                    onMouseLeave={() => setHoveredKey(null)}
                  >
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx="6"
                      fill={isHovered ? '#1d4ed8' : '#19345f'}
                      style={{ transition: 'fill 0.15s ease' }}
                    />
                    <text
                      x={x + barWidth / 2}
                      y={y - 7}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill="#0f172a"
                    >
                      {item.count}
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y={chartHeight - 14}
                      textAnchor="middle"
                      fontSize="11"
                      fill={isHovered ? '#0f172a' : '#64748b'}
                      fontWeight={isHovered ? '600' : '400'}
                    >
                      {item.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </div>
    </section>
  );
}
