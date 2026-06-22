import React from 'react'

export default function RXGate({ gateSize = 32 }) {
  return (
    <g className="gate-rx">
      <rect y="0" fill="rgb(0, 191, 255)" width={gateSize} height={gateSize} />
      <text x="7" y="21.5" fill="#ffffff" fontSize="12">
        RX
      </text>
    </g>
  )
}
