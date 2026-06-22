import React from 'react'

export default function IGate({ gateSize = 32 }) {
  return (
    <g className="gate-i">
      <rect
        y="0"
        fill="rgb(128, 128, 128)"
        width={gateSize}
        height={gateSize}
      />
      <text x="13" y="21.5" fill="#ffffff">
        I
      </text>
    </g>
  )
}
