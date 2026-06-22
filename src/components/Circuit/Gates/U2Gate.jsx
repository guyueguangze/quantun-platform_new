import React from 'react'

export default function U2Gate({ gateSize = 32 }) {
  return (
    <g className="gate-u2">
      <rect y="0" fill="rgb(0, 128, 128)" width={gateSize} height={gateSize} />
      <text x="7" y="21.5" fill="#ffffff" fontSize="12">
        U2
      </text>
    </g>
  )
}
