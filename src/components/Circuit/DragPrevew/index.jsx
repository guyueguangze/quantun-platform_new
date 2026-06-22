import React from 'react'
import {
  HGate,
  XGate,
  YGate,
  ZGate,
  SGate,
  SDaggerGate,
  TGate,
  TDaggerGate,
  IGate,
  RXGate,
  RYGate,
  RZGate,
  PhaseGate,
  CGate,
  MeasurGate,
  SwapGate,
  U1Gate,
  U2Gate,
  U3Gate,
} from '../Gates'
import './index.less'

// 门组件映射表 - 提取到组件外部避免重复创建
const SINGLE_QUBIT_GATES = {
  h: HGate,
  x: XGate,
  y: YGate,
  z: ZGate,
  s: SGate,
  sdg: SDaggerGate,
  t: TGate,
  tdg: TDaggerGate,
  i: IGate,
  rx: RXGate,
  ry: RYGate,
  rz: RZGate,
  p: PhaseGate,
  measure: MeasurGate,
  swap: SwapGate,
  u1: U1Gate,
  u2: U2Gate,
  u3: U3Gate,
}

// 多量子比特门中每个位置可重复使用的门
const MULTI_QUBIT_REPEATABLE = ['h', 'x', 'y', 'z', 'swap']

export default function DragPreview({
  dragPreview = {},
  gateSize = 32,
  dragMode = false,
  dragCurrentPos = { x: 0, y: 0 },
}) {
  const gateName = dragPreview?.name || '?'
  const qubitsLength = dragPreview?.qubits?.length || 1

  // 早期返回
  if (!dragMode || !dragPreview || Object.keys(dragPreview).length === 0) {
    return null
  }

  return (
    <div
      className="drag-preview"
      style={{
        position: 'fixed',
        left: `${dragCurrentPos.x}px`,
        top: `${dragCurrentPos.y}px`,
        zIndex: 9999,
        pointerEvents: 'none',
        transform: 'translate(-50%, -20px)',
        opacity: 0.8,
        transition: 'opacity 0.2s ease',
      }}
    >
      {dragPreview?.mouseX && dragPreview?.mouseY && (
        <div className="mouse-follow-preview">
          <svg width={36} height={qubitsLength === 1 ? 36 : qubitsLength * 40}>
            {qubitsLength > 1 && (
              <line
                x1={16}
                y1={16}
                x2={16}
                y2={qubitsLength * 40 - 22}
                stroke="rgb(0, 45, 160)"
                strokeWidth="1"
              />
            )}
            {dragPreview.qubits?.map((qubit, idx) => {
              const name = gateName?.toLowerCase() || ''
              const isFirstGate = idx === 0
              const isLastGate = idx === qubitsLength - 1

              // 渲染门组件
              let GateComponent = null
              switch (name) {
                case 'cx':
                  GateComponent = isFirstGate ? CGate : XGate
                  break
                case 'cy':
                  GateComponent = isFirstGate ? CGate : YGate
                  break
                case 'cz':
                  GateComponent = isFirstGate ? CGate : ZGate
                  break
                case 'ccx':
                  GateComponent = isLastGate ? XGate : CGate
                  break
                case 'cnot':
                  GateComponent = CGate
                  break
                default:
                  GateComponent =
                    SINGLE_QUBIT_GATES[name] &&
                    (isFirstGate || MULTI_QUBIT_REPEATABLE.includes(name))
                      ? SINGLE_QUBIT_GATES[name]
                      : null
              }

              return (
                <g
                  key={idx}
                  className="gate-container"
                  transform={`translate(0,${idx * 40})`}
                >
                  {GateComponent && <GateComponent gateSize={gateSize} />}
                </g>
              )
            })}
          </svg>
        </div>
      )}
    </div>
  )
}
