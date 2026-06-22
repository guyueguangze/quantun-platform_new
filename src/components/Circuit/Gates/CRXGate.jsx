import React from 'react'

export default function CRXGate({ gateSize = 32 }) {
  return (
    <g className="gate-crx">
      <rect
        y="0"
        type="crx"
        fill="rgb(100, 149, 237)"
        width={gateSize}
        height={gateSize}
      />
      <text x="4" y="21.5" fill="#ffffff" fontSize="10">
        CRx
      </text>
    </g>
  )
}
