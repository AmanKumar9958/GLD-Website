import React, { useState } from 'react'
import { WpmTimelinePoint } from '../../types/typing'

interface TypingSpeedChartProps {
  timeline: WpmTimelinePoint[]
  targetWpm?: number
  dark?: boolean
}

export const TypingSpeedChart: React.FC<TypingSpeedChartProps> = ({
  timeline,
  targetWpm,
  dark = true,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  if (!timeline || timeline.length < 2) {
    return (
      <div
        className={`h-44 border flex items-center justify-center font-mono text-xs ${
          dark
            ? 'bg-[#141517] border-white/10 text-[#7D7970]'
            : 'bg-[#FAF9F5] border-[#141517]/15 text-[#6E6B64]'
        }`}
      >
        Type for at least a few seconds to generate speed telemetry.
      </div>
    )
  }

  // Downsample if timeline is very long (e.g. 15 mins = 900 pts -> keep max ~60 points)
  const points: WpmTimelinePoint[] = []
  const maxPoints = 60
  if (timeline.length <= maxPoints) {
    points.push(...timeline)
  } else {
    const step = (timeline.length - 1) / (maxPoints - 1)
    for (let i = 0; i < maxPoints; i++) {
      points.push(timeline[Math.round(i * step)])
    }
  }

  const width = 700
  const height = 190
  const padLeft = 38
  const padRight = 18
  const padTop = 18
  const padBottom = 26
  const chartW = width - padLeft - padRight
  const chartH = height - padTop - padBottom

  const maxWpmVal = Math.max(
    targetWpm || 40,
    ...points.map((p) => Math.max(p.grossWpm, p.netWpm)),
    20
  )
  const yMax = Math.ceil(maxWpmVal / 10) * 10 + 10
  const maxSec = Math.max(...points.map((p) => p.second), 1)
  const minSec = points[0].second

  const getX = (sec: number) => {
    const span = Math.max(1, maxSec - minSec)
    return padLeft + ((sec - minSec) / span) * chartW
  }

  const getY = (wpm: number) => {
    return padTop + chartH - (Math.min(yMax, Math.max(0, wpm)) / yMax) * chartH
  }

  const netPath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(p.second).toFixed(1)} ${getY(p.netWpm).toFixed(1)}`)
    .join(' ')

  const grossPath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(p.second).toFixed(1)} ${getY(p.grossWpm).toFixed(1)}`)
    .join(' ')

  const areaPath =
    netPath +
    ` L ${getX(points[points.length - 1].second).toFixed(1)} ${(padTop + chartH).toFixed(1)}` +
    ` L ${getX(points[0].second).toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`

  const yTicks = [0, Math.round(yMax * 0.33), Math.round(yMax * 0.66), yMax]
  const hoveredPoint = hoveredIdx !== null ? points[hoveredIdx] : null

  return (
    <div className="relative w-full select-none">
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 font-mono text-[11px]">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 font-semibold text-[#D94E1F]">
            <span className="w-3 h-0.5 bg-[#D94E1F] inline-block" />
            Net WPM
          </span>
          <span className={`flex items-center gap-1.5 font-medium ${dark ? 'text-[#8E8A81]' : 'text-[#6E6B64]'}`}>
            <span className="w-3 h-0.5 border-t border-dashed border-current inline-block" />
            Gross WPM
          </span>
          {targetWpm ? (
            <span className="flex items-center gap-1.5 font-medium text-emerald-500">
              <span className="w-3 h-0.5 border-t border-dotted border-emerald-500 inline-block" />
              Target ({targetWpm})
            </span>
          ) : null}
        </div>
        {hoveredPoint ? (
          <div className={`font-mono text-[11px] font-semibold ${dark ? 'text-[#F5F3EE]' : 'text-[#141517]'}`}>
            {hoveredPoint.second}s &bull; Net: <span className="text-[#D94E1F]">{hoveredPoint.netWpm}</span> &bull; Gross: {hoveredPoint.grossWpm}
          </div>
        ) : (
          <span className={`text-[10px] ${dark ? 'text-[#6F6C65]' : 'text-[#8E8A81]'}`}>
            scrub timeline to inspect per-second wpm
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={`w-full h-44 sm:h-48 border ${
          dark ? 'bg-[#141517] border-white/10' : 'bg-[#FAF9F5] border-[#141517]/15'
        }`}
      >
        <defs>
          <linearGradient id="netWpmGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D94E1F" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#D94E1F" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {yTicks.map((tick) => {
          const y = getY(tick)
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={dark ? '#26282E' : '#E5E0D5'}
                strokeWidth="1"
              />
              <text
                x={padLeft - 6}
                y={y + 3}
                textAnchor="end"
                fontSize="9.5"
                fill={dark ? '#6F6C65' : '#8E8A81'}
                fontFamily="monospace"
              >
                {tick}
              </text>
            </g>
          )
        })}

        {/* Target WPM horizontal line */}
        {targetWpm && targetWpm <= yMax ? (
          <line
            x1={padLeft}
            y1={getY(targetWpm)}
            x2={width - padRight}
            y2={getY(targetWpm)}
            stroke="#10B981"
            strokeWidth="1.2"
            strokeDasharray="3 3"
            opacity="0.6"
          />
        ) : null}

        {/* Gross WPM line */}
        <path
          d={grossPath}
          fill="none"
          stroke={dark ? '#6F6C65' : '#8E8A81'}
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />

        {/* Net WPM gradient fill + line */}
        <path d={areaPath} fill="url(#netWpmGrad)" />
        <path
          d={netPath}
          fill="none"
          stroke="#D94E1F"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Error spikes + interactive hover columns */}
        {points.map((p, idx) => {
          const cx = getX(p.second)
          const cy = getY(p.netWpm)
          const isHovered = hoveredIdx === idx
          return (
            <g
              key={p.second + '_' + idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{ cursor: 'crosshair' }}
            >
              <rect
                x={cx - chartW / points.length / 2}
                y={padTop}
                width={Math.max(8, chartW / points.length)}
                height={chartH}
                fill="transparent"
              />

              {isHovered && (
                <>
                  <line
                    x1={cx}
                    y1={padTop}
                    x2={cx}
                    y2={padTop + chartH}
                    stroke={dark ? '#4B4E57' : '#B5AFA2'}
                    strokeWidth="1"
                  />
                  <circle cx={cx} cy={cy} r="4.5" fill="#D94E1F" stroke="#FFFFFF" strokeWidth="1.5" />
                </>
              )}

              {p.errors > 0 && !isHovered && (
                <circle cx={cx} cy={cy} r="2.5" fill="#EF4444" opacity="0.85" />
              )}
            </g>
          )
        })}

        {/* X Axis start / mid / end labels */}
        <text
          x={padLeft}
          y={height - 7}
          fontSize="9.5"
          fill={dark ? '#6F6C65' : '#8E8A81'}
          fontFamily="monospace"
        >
          {minSec}s
        </text>
        <text
          x={padLeft + chartW / 2}
          y={height - 7}
          textAnchor="middle"
          fontSize="9.5"
          fill={dark ? '#6F6C65' : '#8E8A81'}
          fontFamily="monospace"
        >
          {Math.round((minSec + maxSec) / 2)}s
        </text>
        <text
          x={width - padRight}
          y={height - 7}
          textAnchor="end"
          fontSize="9.5"
          fill={dark ? '#6F6C65' : '#8E8A81'}
          fontFamily="monospace"
        >
          {maxSec}s
        </text>
      </svg>
    </div>
  )
}
