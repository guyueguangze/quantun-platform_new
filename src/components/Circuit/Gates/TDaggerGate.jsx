import React from 'react'

export default function TDaggerGate({ gateSize = 32 }) {
  return (
    <g className="gate-tdg">
      <rect y="0" fill="rgb(220, 20, 60)" width={gateSize} height={gateSize} />
      <text x="8" y="21.5" fill="#ffffff" fontSize="12">
        T†
      </text>
    </g>
  )
}
