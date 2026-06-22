import React from 'react'

export default function CRZGate({ gateSize = 32 }) {
  return (
    <g className="gate-crz">
      <rect
        y="0"
        type="crz"
        fill="rgb(70, 130, 180)"
        width={gateSize}
        height={gateSize}
      />
      <text x="4" y="21.5" fill="#ffffff" fontSize="10">
        CRz
      </text>
    </g>
  )
}
