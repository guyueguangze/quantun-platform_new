import React from 'react'

export default function BarrierGate({ gateSize = 32 }) {
  return (
    <g className="gate-barrier">
      {/* 虚线屏障 */}
      <line
        x1={gateSize / 2}
        y1="0"
        x2={gateSize / 2}
        y2={gateSize}
        strokeWidth="2"
        stroke="rgb(200, 200, 200)"
        strokeDasharray="4,4"
      />
      {/* 顶部和底部的小方块 */}
      <rect
        x={gateSize / 2 - 3}
        y="0"
        width="6"
        height="6"
        fill="rgb(150, 150, 150)"
      />
      <rect
        x={gateSize / 2 - 3}
        y={gateSize - 6}
        width="6"
        height="6"
        fill="rgb(150, 150, 150)"
      />
    </g>
  )
}
