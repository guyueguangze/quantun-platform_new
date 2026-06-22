import React from 'react'

export default function YGate({ gateSize = 32 }) {
  const center = gateSize / 2
  return (
    <g className="gate-y">
      <circle
        cx={center}
        cy={center}
        r={center}
        fill="rgb(255, 140, 0)"
        strokeWidth="0"
        stroke="transparent"
        paintOrder="stroke"
      />
      <text x="11.21875" y="21.5" fill="#ffffff">
        Y
      </text>
    </g>
  )
}
