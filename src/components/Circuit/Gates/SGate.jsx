import React from 'react'

export default function SGate({ gateSize = 32 }) {
  return (
    <g className="gate-s">
      <rect
        y="0"
        type="s"
        fill="rgb(34, 139, 34)"
        width={gateSize}
        height={gateSize}
      />
      <text x="11.21875" y="21.5" fill="#ffffff">
        S
      </text>
    </g>
  )
}
