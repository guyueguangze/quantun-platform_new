import React, { useRef, useEffect, useState } from 'react'
import Qubit from './Qubit'
import './Circuit.less'

// ============================================
// 常量配置 - 量子电路可视化布局参数
// ============================================

// SVG 画布的总宽度（像素）
const SVG_WIDTH = 1000

// 量子线的默认长度（像素），决定电路图的横向延伸范围
const DEFAULT_LINE_LENGTH = 800

// 电路图的内边距（像素），用于在 SVG 边缘留出空白区域
const PADDING = 80

// 量子比特线之间的垂直间距（像素），控制线条的紧密程度
const LINE_SPACING = 40

// 每个门操作占用的列宽（像素），影响门之间的水平间距
const COLUMN_WIDTH = 40

// SVG 画布的最小高度（像素），确保即使只有少量量子比特也有足够显示空间
const MIN_HEIGHT = 240

// SVG 画布的最大高度（像素），防止量子比特过多时画布过高
const MAX_HEIGHT = 600

const getCircuitQubitCount = (circuitGates, lineNumber) => {
  const explicitLineNumber = Number(lineNumber)
  if (Number.isFinite(explicitLineNumber) && explicitLineNumber > 0) {
    return Math.max(4, Math.ceil(explicitLineNumber))
  }

  const maxGateQubitIndex = circuitGates.reduce((maxIndex, gates = []) => {
    const columnMax = gates.reduce((gateMax, gate) => {
      if (!Array.isArray(gate?.qubits) || gate.qubits.length === 0) {
        return gateMax
      }

      return Math.max(gateMax, ...gate.qubits)
    }, maxIndex)

    return Math.max(maxIndex, columnMax)
  }, -1)

  return Math.max(4, maxGateQubitIndex + 1)
}

export default function Circuit({
  circuitGates = [],
  lineNumber,
  previewMode = false,
  newlyInsertedColumn = -1,
  dragMode = false,
  onGateClick,
  onGateHover,
  onDeleteGate,
  onAddGate,
  onGateDragStart,
  onGateDragMove,
  onGateDragEnd,
}) {
  const circuitSvgRef = useRef(null)
  const [selectedGate, setSelectedGate] = useState(null)
  const [isDragOver, setIsDragOver] = useState(false)

  // 使用 ref 保持回调函数的引用
  const onAddGateRef = useRef(onAddGate)
  const onDeleteGateRef = useRef(onDeleteGate)

  // 更新 ref
  useEffect(() => {
    onAddGateRef.current = onAddGate
    onDeleteGateRef.current = onDeleteGate
  }, [onAddGate, onDeleteGate])

  const numQubits = getCircuitQubitCount(circuitGates, lineNumber)

  // 动态计算SVG高度
  const computedSvgHeight = (() => {
    const qubitHeight = numQubits * LINE_SPACING
    const calculatedHeight = qubitHeight + PADDING * 2 + 60
    const clampedHeight = Math.max(
      MIN_HEIGHT,
      Math.min(MAX_HEIGHT, calculatedHeight)
    )
    const finalHeight =
      calculatedHeight > MAX_HEIGHT ? calculatedHeight : clampedHeight
    return isNaN(finalHeight) || finalHeight <= 0 ? 400 : finalHeight
  })()

  // 处理鼠标移动
  const onMouseMove = React.useCallback(() => {
    if (!window.draggedGateData || !circuitSvgRef.current) {
      setIsDragOver(false)
      return
    }

    setIsDragOver(true)
  }, [])

  // 处理鼠标释放
  const onMouseUp = React.useCallback((event) => {
    console.log('Circuit onMouseUp 触发')

    if (!window.draggedGateData) {
      console.log('没有 draggedGateData')
      setIsDragOver(false)
      return
    }

    if (!circuitSvgRef.current) {
      console.log('没有 circuitSvgRef')
      setIsDragOver(false)
      return
    }

    const rect = circuitSvgRef.current.getBoundingClientRect()
    const dropX = event.clientX - rect.left
    const dropY = event.clientY - rect.top

    // 检查鼠标是否在电路区域内
    const isInBounds =
      dropX >= 0 && dropX <= rect.width && dropY >= 0 && dropY <= rect.height

    console.log('释放位置:', { dropX, dropY, isInBounds })

    if (!isInBounds) {
      console.log('释放位置不在电路区域内')
      setIsDragOver(false)
      return
    }

    // 计算量子比特和列索引
    const rowIndex = Math.min(
      numQubits - 1,
      Math.max(0, Math.floor((dropY - PADDING) / LINE_SPACING))
    )
    const columnIndex = Math.max(
      0,
      Math.floor((dropX - PADDING) / COLUMN_WIDTH)
    )

    // console.log('目标位置:', { row: rowIndex, column: columnIndex })
    // console.log('draggedGateData:', window.draggedGateData)
    // console.log('onAddGateRef.current 是否存在:', !!onAddGateRef.current)

    // 添加门到新位置（删除逻辑已在 handleAddGateToCircuit 中处理）
    if (onAddGateRef.current) {
      const gateDataToAdd = {
        ...window.draggedGateData,
        column: columnIndex,
        row: rowIndex,
      }
      console.log('调用 onAddGate，数据:', gateDataToAdd)
      onAddGateRef.current(gateDataToAdd)
    } else {
      console.error('onAddGateRef.current 不存在！')
    }

    // 清理拖拽状态（不清理 window.draggedGateData，由发起拖拽的组件清理）
    setIsDragOver(false)
  }, [numQubits])

  // 添加全局鼠标事件监听
  useEffect(() => {
    console.log('Circuit: 注册全局鼠标事件监听器')

    const wrappedMouseMove = (e) => {
      // console.log('Circuit: mousemove 事件')
      onMouseMove(e)
    }

    const wrappedMouseUp = (e) => {
      console.log('Circuit: mouseup 全局事件触发')
      onMouseUp(e)
    }

    document.addEventListener('mousemove', wrappedMouseMove)
    document.addEventListener('mouseup', wrappedMouseUp)

    return () => {
      console.log('Circuit: 移除全局鼠标事件监听器')
      document.removeEventListener('mousemove', wrappedMouseMove)
      document.removeEventListener('mouseup', wrappedMouseUp)
    }
  }, [onMouseMove, onMouseUp])

  // 计算电路宽度
  const circuitWidth = Math.max(
    circuitGates.length * COLUMN_WIDTH + PADDING,
    DEFAULT_LINE_LENGTH
  )
  return (
    <div className={`circuit-display ${previewMode ? 'preview-mode' : ''}`}>
      <div className="circuit-container">
        <div className="svg-wrapper">
          <svg
            ref={circuitSvgRef}
            width={circuitWidth}
            height={computedSvgHeight}
            className={`circuit-svg ${isDragOver ? 'drag-over' : ''} ${
              dragMode ? 'drag-mode' : ''
            }`}
            onClick={(e) => {
              if (
                e.target === circuitSvgRef.current ||
                e.target.classList.contains('circuit-svg')
              ) {
                setSelectedGate(null)
                onGateClick?.(null)
              }
            }}
          >
            {/* 量子比特线 */}
            <g className="qubit-lines">
              {Array.from({ length: numQubits }, (_, i) => i).map((index) => (
                <g key={index}>
                  <text
                    x={PADDING - 30}
                    y={index * LINE_SPACING + PADDING + 3}
                    fontSize="12"
                    fill="#409EFF"
                    fontWeight="bold"
                  >
                    q[{index}]
                  </text>
                  <line
                    x1={PADDING}
                    y1={PADDING + index * LINE_SPACING}
                    x2={circuitWidth}
                    y2={PADDING + index * LINE_SPACING}
                    stroke="#d9d9d9"
                    strokeWidth="1"
                  />
                </g>
              ))}
            </g>

            {/* 电路门 */}
            {circuitGates?.length > 0 && (
              <g className="circuit-gates">
                <g className="circuit-content">
                  {circuitGates.map((gates, index) => (
                    <Qubit
                      key={index}
                      gates={gates}
                      qubitIndex={index}
                      svgWidth={SVG_WIDTH}
                      svgHeight={computedSvgHeight}
                      defaultLineLength={DEFAULT_LINE_LENGTH}
                      padding={index * COLUMN_WIDTH + PADDING}
                      gateSize={32}
                      selectedGate={selectedGate}
                      previewMode={previewMode}
                      newlyInsertedColumn={newlyInsertedColumn}
                      onGateClick={(gateInfo) => {
                        setSelectedGate(gateInfo)
                        onGateClick?.(gateInfo)
                      }}
                      onGateHover={onGateHover}
                      onDeleteGate={onDeleteGate}
                      onGateDragStart={onGateDragStart}
                      onGateDragMove={onGateDragMove}
                      onGateDragEnd={onGateDragEnd}
                    />
                  ))}
                </g>
              </g>
            )}
          </svg>
        </div>
      </div>
    </div>
  )
}
