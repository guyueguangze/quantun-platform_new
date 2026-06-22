import React from 'react'

export default function ZGate({ gateSize = 32 }) {
  const center = gateSize / 2
  return (
    <g className="gate-z">
      <circle
        cx={center}
        cy={center}
        r={center}
        fill="rgb(138, 43, 226)"
        strokeWidth="0"
        stroke="transparent"
        paintOrder="stroke"
      />
      <text x="11.21875" y="21.5" fill="#ffffff">
        Z
      </text>
    </g>
  )
}
