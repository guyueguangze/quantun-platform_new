import React from 'react'

export default function CRYGate({ gateSize = 32 }) {
  return (
    <g className="gate-cry">
      <rect
        y="0"
        type="cry"
        fill="rgb(65, 105, 225)"
        width={gateSize}
        height={gateSize}
      />
      <text x="4" y="21.5" fill="#ffffff" fontSize="10">
        CRy
      </text>
    </g>
  )
}
