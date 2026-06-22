import React, { useRef, useEffect, useState } from 'react'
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
  ResetGate,
  BarrierGate,
  CRXGate,
  CRYGate,
  CRZGate,
  U1Gate,
  U2Gate,
  U3Gate,
} from './Gates'
export default function Gate({
  gate,
  qubitIndex,
  gateSize = 32,
  isSelected = false,
  previewMode = false,
  isNewlyInserted = false,
  onGateClick,
  onDeleteGate,
  onDragStart,
  onDragMove,
  onDragEnd,
}) {
  const [isDragging, setIsDragging] = useState(false)
  const [draggedGate, setDraggedGate] = useState(null)
  const [dragStartPos, setDragStartPos] = useState({ x: 0, y: 0 })
  // console.log(gate, 666)

  useEffect(() => {
    const handleGlobalMouseMove = (event) => {
      if (!isDragging) return

      setDragStartPos({
        x: event.clientX,
        y: event.clientY,
      })

      onDragMove?.({
        gate: draggedGate,
        qubitIndex,
        currentPos: {
          x: event.clientX,
          y: event.clientY,
        },
      })
    }

    const handleGlobalMouseUp = (event) => {
      console.log('Gate: handleGlobalMouseUp 触发, isDragging:', isDragging)

      if (!isDragging) return

      const draggedGateData = draggedGate

      console.log('Gate: 准备清理拖拽状态')

      setIsDragging(false)
      setDraggedGate(null)

      document.body.style.userSelect = ''
      document.body.style.cursor = ''

      onDragEnd?.({
        gate: draggedGateData,
        qubitIndex,
        endPos: dragStartPos,
      })

      console.log('Gate: 将在 100ms 后清理 window.draggedGateData')
      // 延迟清理，确保 Circuit 组件先处理完 mouseup 事件
      setTimeout(() => {
        console.log('Gate: 清理 window.draggedGateData')
        window.draggedGateData = null
      }, 100)
    }

    document.addEventListener('mousemove', handleGlobalMouseMove)
    document.addEventListener('mouseup', handleGlobalMouseUp)

    console.log('Gate: 已注册全局 mouseup 监听器')

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove)
      document.removeEventListener('mouseup', handleGlobalMouseUp)
    }
  }, [isDragging, draggedGate, dragStartPos, qubitIndex, onDragMove, onDragEnd])

  if (!gate) return null

  const handleGateClick = () => {
    onGateClick?.({
      gate,
      qubitIndex,
    })
  }

  const handleDeleteClick = (e) => {
    e.stopPropagation()
    onDeleteGate?.({
      gate,
      qubitIndex,
    })
  }

  const startDrag = (event) => {
    event.preventDefault()
    event.stopPropagation()

    console.log('=== Gate startDrag ===')
    console.log('gate 对象:', gate)
    console.log('gate.id:', gate?.id)
    console.log('gate.name:', gate?.name)
    console.log('qubitIndex:', qubitIndex)

    setIsDragging(true)
    setDraggedGate(gate)

    const startPos = {
      x: event.clientX,
      y: event.clientY,
    }
    setDragStartPos(startPos)

    // 准备拖拽的门数据
    const gateData = {
      ...gate,
      params: { ...(gate?.params || {}) },
      isDragged: true,
      originalQubitIndex: qubitIndex,
      dragStartTime: Date.now(),
    }

    console.log('设置 window.draggedGateData:', gateData)
    console.log('isDragged:', gateData.isDragged)
    console.log('originalQubitIndex:', gateData.originalQubitIndex)

    window.draggedGateData = gateData

    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'grabbing'

    onDragStart?.({
      gate,
      qubitIndex,
      startPos,
    })
  }

  const selectedGateSize =
    gate.qubits?.length === 1 ? 36 : gate.qubits?.length * 40

  // 渲染门组件
  const renderGateComponent = (qubit, index) => {
    const gateName = gate.name

    switch (gateName) {
      case 'h':
        return <HGate gateSize={gateSize} />
      case 'cx':
        // console.log('cx', index)

        return index === 0 ? (
          <CGate gateSize={gateSize} />
        ) : (
          <XGate gateSize={gateSize} />
        )
      case 'ccx':
        return qubit === Math.max(...gate.qubits) ? (
          <XGate gateSize={gateSize} />
        ) : (
          <CGate gateSize={gateSize} />
        )
      case 'cy':
        return index === 0 ? (
          <CGate gateSize={gateSize} />
        ) : (
          <YGate gateSize={gateSize} />
        )
      case 'cz':
        return index === 0 ? (
          <CGate gateSize={gateSize} />
        ) : (
          <ZGate gateSize={gateSize} />
        )
      case 'cnot':
        return <CGate gateSize={gateSize} />
      case 'x':
        return <XGate gateSize={gateSize} />
      case 'y':
        return <YGate gateSize={gateSize} />
      case 'z':
        return <ZGate gateSize={gateSize} />
      case 's':
        return index === 0 ? <SGate gateSize={gateSize} /> : null
      case 'sdg':
        return index === 0 ? <SDaggerGate gateSize={gateSize} /> : null
      case 't':
        return index === 0 ? <TGate gateSize={gateSize} /> : null
      case 'tdg':
        return index === 0 ? <TDaggerGate gateSize={gateSize} /> : null
      case 'i':
        return index === 0 ? <IGate gateSize={gateSize} /> : null
      case 'rx':
        return index === 0 ? <RXGate gateSize={gateSize} /> : null
      case 'ry':
        return index === 0 ? <RYGate gateSize={gateSize} /> : null
      case 'rz':
        return index === 0 ? <RZGate gateSize={gateSize} /> : null
      case 'p':
        return index === 0 ? <PhaseGate gateSize={gateSize} /> : null
      case 'measure':
        return index === 0 ? <MeasurGate gateSize={gateSize} /> : null
      case 'swap':
        return <SwapGate gateSize={gateSize} />
      case 'reset':
        return index === 0 ? <ResetGate gateSize={gateSize} /> : null
      case 'barrier':
        return <BarrierGate gateSize={gateSize} />
      case 'crx':
        return index === 0 ? (
          <CGate gateSize={gateSize} />
        ) : (
          <CRXGate gateSize={gateSize} />
        )
      case 'cry':
        return index === 0 ? (
          <CGate gateSize={gateSize} />
        ) : (
          <CRYGate gateSize={gateSize} />
        )
      case 'crz':
        return index === 0 ? (
          <CGate gateSize={gateSize} />
        ) : (
          <CRZGate gateSize={gateSize} />
        )
      case 'u1':
        return index === 0 ? <U1Gate gateSize={gateSize} /> : null
      case 'u2':
        return index === 0 ? <U2Gate gateSize={gateSize} /> : null
      case 'u3':
        return index === 0 ? <U3Gate gateSize={gateSize} /> : null
      default:
        return null
    }
  }

  return (
    <g>
      {/* 多比特门的连接线 */}
      {gate.qubits && gate.qubits.length > 1 && (
        <line
          x1="16"
          y1={Math.min(...gate.qubits) * 40 + 16}
          x2="16"
          y2={Math.max(...gate.qubits) * 40 + 16}
          stroke="rgb(0, 45, 160)"
          strokeWidth="1"
          style={{ pointerEvents: 'none' }}
        />
      )}

      {/* 透明矩形用于捕获鼠标事件并显示提示 */}
      <rect
        x="-4"
        y={Math.min(...(gate.qubits || [0])) * 40 - 4}
        width={gateSize + 8}
        height={selectedGateSize + 8}
        fill="transparent"
        stroke="none"
        style={{
          pointerEvents: 'all',
          cursor: isDragging ? 'grabbing' : 'grab',
        }}
        onClick={handleGateClick}
        onMouseDown={startDrag}
      >
        {/* SVG 原生提示 */}
        <title>
          {JSON.stringify(gate.params)
            .replace(/["{}]/g, '')
            .replace(/[:,]/g, (m) => (m === ',' ? '\n' : '='))}
        </title>
      </rect>

      {/* 选中状态的边框 */}
      {isSelected && (
        <g transform={`translate(0,${Math.min(...(gate.qubits || [0])) * 40})`}>
          <rect
            x="-2"
            y="-2"
            width={gateSize + 4}
            height={selectedGateSize}
            fill="none"
            stroke="rgb(0, 45, 160)"
            strokeWidth="1"
            rx="2"
          />
          {/* 新插入门的高亮边框 */}
          {isNewlyInserted && (
            <rect
              x="-3"
              y="-3"
              width={gateSize + 6}
              height={selectedGateSize + 6}
              fill="none"
              stroke="#4facfe"
              strokeWidth="3"
              rx="3"
              className="newly-inserted"
            />
          )}
          {/* 右上角删除图标 */}
          <g className="selection-icon" onClick={handleDeleteClick}>
            <circle cx={gateSize + 4} cy="-4" r="8" fill="#ff4757" />
            <text
              x={gateSize + 4}
              y="0"
              textAnchor="middle"
              fill="white"
              fontSize="12"
              fontWeight="bold"
            >
              ×
            </text>
          </g>
        </g>
      )}

      {/* 门组件 */}
      {gate.qubits?.map((qubit, index) => (
        <g
          key={index}
          className={`gate-container ${isDragging ? 'dragging' : ''}`}
          transform={`translate(0,${qubit * 40})`}
          style={{ pointerEvents: 'none' }}
        >
          {renderGateComponent(qubit, index)}
        </g>
      ))}
    </g>
  )
}
