import React from 'react'

export default function XGate({ gateSize = 32 }) {
  const center = gateSize / 2
  return (
    <g className="gate-x">
      <circle
        cx={center}
        cy={center}
        r={center}
        fill="rgb(0, 45, 160)"
        strokeWidth="0"
        stroke="transparent"
        paintOrder="stroke"
      />
      <line
        x1={center - 8}
        y1={center}
        x2={center + 8}
        y2={center}
        strokeWidth="1.25"
        stroke="rgb(255, 255, 255)"
      />
      <line
        x1={center}
        y1={center - 8}
        x2={center}
        y2={center + 8}
        strokeWidth="1.25"
        stroke="rgb(255, 255, 255)"
      />
    </g>
  )
}
