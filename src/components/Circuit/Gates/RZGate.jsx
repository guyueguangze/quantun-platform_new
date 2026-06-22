import React from 'react'

export default function RZGate({ gateSize = 32 }) {
  return (
    <g className="gate-rz">
      <rect y="0" fill="rgb(70, 130, 180)" width={gateSize} height={gateSize} />
      <text x="7" y="21.5" fill="#ffffff" fontSize="12">
        RZ
      </text>
    </g>
  )
}
