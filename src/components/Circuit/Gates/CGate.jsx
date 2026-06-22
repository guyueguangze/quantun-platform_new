import React from 'react'

export default function CGate({ gateSize = 32 }) {
  const center = gateSize / 2
  return (
    <g className="gate-control">
      <circle cx={center} cy={center} r="4" fill="rgb(0, 45, 156)" />
    </g>
  )
}
