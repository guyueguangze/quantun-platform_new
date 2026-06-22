import React from 'react'

export default function HGate({ gateSize = 32 }) {
  return (
    <g className="gate-h">
      <rect
        y="0"
        type="h"
        fill="rgb(250, 77, 86)"
        width={gateSize}
        height={gateSize}
      />
      <text x="11.21875" y="21.5" fill="#ffffff">
        H
      </text>
    </g>
  )
}
