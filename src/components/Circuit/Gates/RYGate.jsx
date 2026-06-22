import React from 'react'

export default function RYGate({ gateSize = 32 }) {
  return (
    <g className="gate-ry">
      <rect y="0" fill="rgb(30, 144, 255)" width={gateSize} height={gateSize} />
      <text x="7" y="21.5" fill="#ffffff" fontSize="12">
        RY
      </text>
    </g>
  )
}
