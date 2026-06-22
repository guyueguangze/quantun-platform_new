import React from 'react'

export default function PhaseGate({ gateSize = 32 }) {
  return (
    <g className="gate-phase">
      <rect y="0" fill="rgb(148, 0, 211)" width={gateSize} height={gateSize} />
      <text x="11.21875" y="21.5" fill="#ffffff">
        P
      </text>
    </g>
  )
}
