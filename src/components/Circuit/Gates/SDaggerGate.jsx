import React from 'react'

export default function SDaggerGate({ gateSize = 32 }) {
  return (
    <g className="gate-sdg">
      <rect y="0" fill="rgb(0, 128, 0)" width={gateSize} height={gateSize} />
      <text x="8" y="21.5" fill="#ffffff" fontSize="12">
        S†
      </text>
    </g>
  )
}
