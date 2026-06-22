import React from 'react'
import Gate from './Gate'

export default function Qubit({
  gates,
  qubitIndex,
  svgWidth,
  svgHeight,
  defaultLineLength,
  padding,
  gateSize = 32,
  selectedGate,
  previewMode = false,
  newlyInsertedColumn = -1,
  onGateClick,
  onGateHover,
  onDeleteGate,
  onGateDragStart,
  onGateDragMove,
  onGateDragEnd,
}) {
  // 检查门是否被选中
  const isGateSelected = (gate) => {
    return selectedGate && selectedGate.gate && selectedGate.gate.id === gate.id
  }

  // 检查门是否是新插入的
  const isNewlyInserted = (gate) => {
    if (!previewMode || newlyInsertedColumn === -1) {
      return false
    }
    return gate.column === newlyInsertedColumn
  }

  // 处理门点击事件
  const handleGateClick = (gateData) => {
    onGateClick?.({
      ...gateData,
      qubitIndex,
    })
  }

  // 处理删除门事件
  const handleDeleteGate = (gateData) => {
    onDeleteGate?.({
      ...gateData,
      qubitIndex,
    })
  }

  // 处理拖拽开始
  const handleGateDragStart = (data) => {
    onGateDragStart?.(data)
  }

  // 处理拖拽移动
  const handleGateDragMove = (data) => {
    onGateDragMove?.(data)
  }

  // 处理拖拽结束
  const handleGateDragEnd = (data) => {
    onGateDragEnd?.(data)
  }

  // 处理门悬停
  const handleGateHover = (gate, gateIndex, isHovering) => {
    if (isHovering) {
      onGateHover?.({
        gate,
        gateIndex,
        qubitIndex,
      })
    }
  }

  return (
    <g className="qubit-container" transform={`translate(${padding},${64})`}>
      {gates.map((gate, index) => (
        <Gate
          key={gate.id || index}
          gate={gate}
          qubitIndex={qubitIndex}
          gateSize={gateSize}
          isSelected={isGateSelected(gate)}
          previewMode={previewMode}
          isNewlyInserted={isNewlyInserted(gate)}
          onGateClick={handleGateClick}
          onDeleteGate={handleDeleteGate}
          onDragStart={handleGateDragStart}
          onDragMove={handleGateDragMove}
          onDragEnd={handleGateDragEnd}
        />
      ))}
    </g>
  )
}
