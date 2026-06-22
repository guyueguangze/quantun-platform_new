import React from 'react'

export default function TGate({ gateSize = 32 }) {
  return (
    <g className="gate-t">
      <rect
        y="0"
        type="t"
        fill="rgb(255, 69, 0)"
        width={gateSize}
        height={gateSize}
      />
      <text x="11.21875" y="21.5" fill="#ffffff">
        T
      </text>
    </g>
  )
}
