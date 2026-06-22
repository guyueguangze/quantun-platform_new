import React from 'react'

export default function SwapGate({ gateSize = 32 }) {
  return (
    <g className="gate-swap">
      <line
        x1="8"
        y1="8"
        x2="24"
        y2="24"
        strokeWidth="1.25"
        stroke="rgb(0, 45, 160)"
      />
      <line
        x1="24"
        y1="8"
        x2="8"
        y2="24"
        strokeWidth="1.25"
        stroke="rgb(0, 45, 160)"
      />
    </g>
  )
}
