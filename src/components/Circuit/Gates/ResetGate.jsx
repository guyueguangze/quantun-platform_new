import React from 'react'

export default function ResetGate({ gateSize = 32 }) {
  return (
    <g className="gate-reset">
      <rect
        y="0"
        type="reset"
        fill="rgb(255, 99, 71)"
        width={gateSize}
        height={gateSize}
      />
      <text x="7" y="21.5" fill="#ffffff" fontSize="11">
        |0⟩
      </text>
    </g>
  )
}
