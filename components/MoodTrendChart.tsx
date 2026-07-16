"use client";

import { useState } from "react";

const WIDTH = 320;
const HEIGHT = 160;
const PAD = { top: 12, right: 12, bottom: 8, left: 20 };
const PLOT_W = WIDTH - PAD.left - PAD.right;
const PLOT_H = HEIGHT - PAD.top - PAD.bottom;

// Validated categorical slots 1 (blue) and 2 (green) — see dataviz skill.
const COLOR_ME = "#2a78d6";
const COLOR_PARTNER = "#008300";
const SURFACE = "#faf6f1";

export type MoodPoint = { date: string; score: number };

function buildPath(points: MoodPoint[], xScale: (d: string) => number, yScale: (s: number) => number) {
  return points.map((p, i) => `${i === 0 ? "M" : "L"} ${xScale(p.date)} ${yScale(p.score)}`).join(" ");
}

export function MoodTrendChart({
  mine,
  partner,
  partnerName,
}: {
  mine: MoodPoint[];
  partner: MoodPoint[];
  partnerName: string | null;
}) {
  const [hover, setHover] = useState<{ x: number; y: number; label: string } | null>(null);

  const allTimes = [...mine, ...partner].map((p) => new Date(p.date).getTime());
  const now = new Date().getTime();
  const minDate = allTimes.length ? Math.min(...allTimes) : now - 6 * 86400000;
  const maxDate = allTimes.length ? Math.max(...allTimes) : now;
  const span = Math.max(maxDate - minDate, 86400000);

  const xScale = (d: string) => PAD.left + ((new Date(d).getTime() - minDate) / span) * PLOT_W;
  const yScale = (s: number) => PAD.top + PLOT_H - ((s - 1) / 9) * PLOT_H;

  const hasData = mine.length > 0 || partner.length > 0;

  return (
    <div>
      <div className="mb-2 flex items-center gap-4 text-xs text-charcoal-soft">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ background: COLOR_ME }} />
          You
        </span>
        {partnerName && (
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: COLOR_PARTNER }} />
            {partnerName}
          </span>
        )}
      </div>

      {!hasData ? (
        <p className="text-sm text-charcoal-soft">No check-ins yet — your trend will appear here.</p>
      ) : (
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label="Mood over time">
          {[1, 5, 10].map((score) => (
            <g key={score}>
              <line
                x1={PAD.left}
                x2={WIDTH - PAD.right}
                y1={yScale(score)}
                y2={yScale(score)}
                stroke="#e8d2c9"
                strokeWidth={1}
              />
              <text x={2} y={yScale(score) + 3} fontSize={8} fill="#7a6f68">
                {score}
              </text>
            </g>
          ))}

          {mine.length > 1 && (
            <path
              d={buildPath(mine, xScale, yScale)}
              fill="none"
              stroke={COLOR_ME}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {partner.length > 1 && (
            <path
              d={buildPath(partner, xScale, yScale)}
              fill="none"
              stroke={COLOR_PARTNER}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {mine.map((p) => (
            <circle
              key={`me-${p.date}`}
              cx={xScale(p.date)}
              cy={yScale(p.score)}
              r={4}
              fill={COLOR_ME}
              stroke={SURFACE}
              strokeWidth={2}
              onMouseEnter={() => setHover({ x: xScale(p.date), y: yScale(p.score), label: `You: ${p.score}` })}
              onMouseLeave={() => setHover(null)}
            />
          ))}
          {partner.map((p) => (
            <circle
              key={`partner-${p.date}`}
              cx={xScale(p.date)}
              cy={yScale(p.score)}
              r={4}
              fill={COLOR_PARTNER}
              stroke={SURFACE}
              strokeWidth={2}
              onMouseEnter={() =>
                setHover({ x: xScale(p.date), y: yScale(p.score), label: `${partnerName}: ${p.score}` })
              }
              onMouseLeave={() => setHover(null)}
            />
          ))}

          {hover && (
            <g>
              <line
                x1={hover.x}
                x2={hover.x}
                y1={PAD.top}
                y2={PAD.top + PLOT_H}
                stroke="#9c4a5c"
                strokeWidth={1}
                strokeDasharray="2,2"
              />
              <rect
                x={Math.min(Math.max(hover.x - 28, 0), WIDTH - 56)}
                y={Math.max(hover.y - 24, 0)}
                width={56}
                height={16}
                rx={4}
                fill="#3a3230"
              />
              <text
                x={Math.min(Math.max(hover.x, 28), WIDTH - 28)}
                y={Math.max(hover.y - 12, 12)}
                fontSize={9}
                fill={SURFACE}
                textAnchor="middle"
              >
                {hover.label}
              </text>
            </g>
          )}
        </svg>
      )}
    </div>
  );
}
