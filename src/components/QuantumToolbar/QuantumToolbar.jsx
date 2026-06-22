import React, { useState, useEffect } from 'react'
import './QuantumToolbar.less'

// 门配置 - 提取到组件外部
const SINGLE_QUBIT_GATES = [
  {
    name: 'h',
    symbol: 'H',
    description: 'Hadamard门',
    bit: 1,
    color: 'rgb(250, 77, 86)',
    params: {},
    qubits: [0],
  },
  {
    name: 'x',
    symbol: 'X',
    description: 'Pauli-X门',
    bit: 1,
    color: 'rgb(0, 45, 160)',
    params: {},
    qubits: [0],
  },
  {
    name: 'y',
    symbol: 'Y',
    description: 'Pauli-Y门',
    bit: 1,
    color: 'rgb(255, 140, 0)',
    params: {},
    qubits: [0],
  },
  {
    name: 'z',
    symbol: 'Z',
    description: 'Pauli-Z门',
    bit: 1,
    color: 'rgb(138, 43, 226)',
    params: {},
    qubits: [0],
  },
  {
    name: 's',
    symbol: 'S',
    description: 'S门',
    bit: 1,
    color: 'rgb(34, 139, 34)',
    params: {},
    qubits: [0],
  },
  {
    name: 'sdg',
    symbol: 'S†',
    description: 'S共轭门',
    bit: 1,
    color: 'rgb(0, 128, 0)',
    params: {},
    qubits: [0],
  },
  {
    name: 't',
    symbol: 'T',
    description: 'T门',
    bit: 1,
    color: 'rgb(255, 69, 0)',
    params: {},
    qubits: [0],
  },
  {
    name: 'tdg',
    symbol: 'T†',
    description: 'T共轭门',
    bit: 1,
    color: 'rgb(220, 20, 60)',
    params: {},
    qubits: [0],
  },
  {
    name: 'p',
    symbol: 'P',
    description: '相位门',
    bit: 1,
    color: 'rgb(148, 0, 211)',
    params: {},
    qubits: [0],
  },
]

const MULTI_QUBIT_GATES = [
  {
    name: 'cnot',
    symbol: '⊕',
    description: '受控NOT门',
    bit: 2,
    color: 'rgb(0, 45, 156)',
    params: {},
    qubits: [0, 1],
  },
  {
    name: 'cx',
    symbol: '⊕',
    description: '受控X门',
    bit: 2,
    color: 'rgb(0, 45, 156)',
    params: {},
    qubits: [0, 1],
  },
  {
    name: 'cy',
    symbol: '⊕',
    description: '受控Y门',
    bit: 2,
    color: 'rgb(0, 45, 156)',
    params: {},
    qubits: [0, 1],
  },
  {
    name: 'cz',
    symbol: '⊕',
    description: '受控Z门',
    bit: 2,
    color: 'rgb(0, 45, 156)',
    params: {},
    qubits: [0, 1],
  },
  {
    name: 'swap',
    symbol: '×',
    description: '交换门',
    bit: 2,
    color: 'rgb(0, 45, 156)',
    params: {},
    qubits: [0, 1],
  },
  {
    name: 'ccx',
    symbol: '⊕⊕',
    description: 'Toffoli门',
    bit: 3,
    color: 'rgb(0, 45, 156)',
    params: {},
    qubits: [0, 1, 2],
  },
]

const MEASUREMENT_GATES = [
  {
    name: 'measure',
    symbol: 'M',
    description: '测量门',
    bit: 1,
    color: 'rgb(255, 69, 0)',
    params: {},
    qubits: [0],
  },
]

export default function QuantumToolbar({
  onDragStart,
  onDragEnd,
  onDragPreviewUpdate,
}) {
  const [isDragging, setIsDragging] = useState(false)

  const startDrag = (event, gate) => {
    event.preventDefault()

    // 准备门数据
    const gateData = {
      ...gate,
      params: { ...(gate?.params || {}) },
    }
    window.draggedGateData = gateData

    const pos = { x: event.clientX, y: event.clientY }

    setIsDragging(true)

    // 通知父组件更新预览数据
    const previewData = {
      ...gate,
      qubits: gate.qubits || [0],
      name: gate.name || gate.type,
      symbol: gate.symbol || gate.name || gate.type,
      color: gate.color || '#409EFF',
      mouseX: pos.x,
      mouseY: pos.y,
      x: pos.x,
      y: pos.y,
    }
    onDragPreviewUpdate?.(previewData)

    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'grabbing'

    onDragStart?.(gate, event)
  }

  const handleMouseMove = (event) => {
    if (!isDragging) return

    // 通知父组件更新预览位置
    onDragPreviewUpdate?.({
      mouseX: event.clientX,
      mouseY: event.clientY,
      x: event.clientX,
      y: event.clientY,
    })
  }

  const handleMouseUp = () => {
    if (!isDragging) return

    setIsDragging(false)

    document.body.style.userSelect = ''
    document.body.style.cursor = ''

    onDragEnd?.()

    // 延迟清理 draggedGateData，确保 Circuit 组件的 onMouseUp 先执行
    setTimeout(() => {
      window.draggedGateData = null
    }, 100)
  }

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging])

  // 渲染门分类
  const renderGateCategory = (title, gates) => (
    <div className="gate-category">
      <h4 className="category-title">{title}</h4>
      <div className="gate-grid">
        {gates.map((gate) => (
          <div
            key={gate.name}
            className="gate-item"
            title={gate.description}
            onMouseDown={(e) => startDrag(e, gate)}
          >
            <div className="gate-icon" style={{ backgroundColor: gate.color }}>
              <span className="gate-symbol">{gate.symbol}</span>
            </div>
            <span className="gate-label">{gate.name}</span>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="quantum-toolbar">
      <div className="toolbar-section">
        <div className="section-header">
          <h3>量子门</h3>
        </div>

        {renderGateCategory('单比特门', SINGLE_QUBIT_GATES)}
        {renderGateCategory('多比特门', MULTI_QUBIT_GATES)}
        {renderGateCategory('测量门', MEASUREMENT_GATES)}
      </div>
    </div>
  )
}
