import React, { useState, useEffect, useRef } from 'react'
import { Button, message, Modal, Select, Spin } from 'antd'
import {
  FileTextOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import Circuit from '@/components/Circuit/Circuit'
import QuantumToolbar from '@/components/QuantumToolbar/QuantumToolbar'
import CodeEditor from '@/components/CodeEditor/CodeEditor'
import DragPreview from '@/components/Circuit/DragPrevew'
import QuantumResultChart from './QuantumResultChart'
import { loadQuantumCircuit, addProcessedGates } from './quantumCircuitUtils'
import { runQuantumCircuit } from '@/api/quantum'
import { QASM_TEMPLATES, getTemplateByKey } from './qasmTemplates'
import './index.less'

export default function QuantumCode() {
  const [messageApi, messageContextHolder] = message.useMessage()
  const [quantumCircuit, setQuantumCircuit] = useState(null)
  const [circuitGates, setCircuitGates] = useState([[], [], [], []])
  const [lineNumber, setLineNumber] = useState(4)
  const [qasm, setQasm] = useState('')
  const [runResult, setRunResult] = useState(null)
  const [currentTime, setCurrentTime] = useState(
    new Date().toLocaleTimeString('zh-CN'),
  )
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isRunning, setIsRunning] = useState(false)
  const [dragPreviewData, setDragPreviewData] = useState(null)
  const [selectedTemplateKey, setSelectedTemplateKey] = useState(
    QASM_TEMPLATES[0].key,
  )
  const [activeTemplate, setActiveTemplate] = useState(null)

  const circuitRef = useRef(null)

  // 初始化量子电路
  const initializeCircuit = async () => {
    setIsLoading(true)
    try {
      await loadQuantumCircuit()
      const QuantumCircuit = new window.QuantumCircuit(4)
      setQasm(QuantumCircuit.exportQASM())
      setQuantumCircuit(QuantumCircuit)
      messageApi.open({
        type: 'success',
        content: '量子电路初始化成功',
      })
    } catch (error) {
      console.error('初始化量子电路失败:', error)
      messageApi.open({
        type: 'error',
        content: '量子电路库加载失败',
      })
    } finally {
      setIsLoading(false)
    }
  }

  // 加载量子电路库和定时更新时间
  useEffect(() => {
    initializeCircuit()
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('zh-CN'))
    }, 60000)

    return () => clearInterval(timer)
  }, [])

  // 更新电路状态的辅助函数
  const updateCircuitState = (updatedCircuit) => {
    // TODO: 实现QASM导出功能
    setQasm(updatedCircuit.exportQASM())
    setLineNumber(updatedCircuit?.gates?.length || 4)

    if (updatedCircuit) {
      const circuitWithGates = addProcessedGates(updatedCircuit)
      setCircuitGates(circuitWithGates.newGates())
    }
  }

  const importQasmToCircuit = (qasmCode) => {
    return new Promise((resolve, reject) => {
      if (!window.QuantumCircuit) {
        reject(new Error('量子电路库未加载'))
        return
      }

      const QuantumCircuit = window.QuantumCircuit
      const importedCircuit = new QuantumCircuit()
      importedCircuit.importQASM(qasmCode, (errors) => {
        if (errors && errors.length > 0) {
          reject(new Error('QASM模板导入失败'))
          return
        }
        resolve(importedCircuit)
      })
    })
  }

  const handleLoadTemplate = async () => {
    const template = getTemplateByKey(selectedTemplateKey)
    setIsLoading(true)

    try {
      await loadQuantumCircuit()
      const importedCircuit = await importQasmToCircuit(template.qasm)
      setQuantumCircuit(importedCircuit)
      setQasm(template.qasm)
      setLineNumber(template.qubits)
      setActiveTemplate(template)
      setRunResult(null)

      const circuitWithGates = addProcessedGates(importedCircuit)
      setCircuitGates(circuitWithGates.newGates())

      messageApi.open({
        type: 'success',
        content: `${template.name} 已加载`,
      })
    } catch (error) {
      console.error('加载QASM模板失败:', error)
      messageApi.open({
        type: 'error',
        content: error.message || '模板加载失败',
      })
    } finally {
      setIsLoading(false)
    }
  }

  // 检查指定位置是否被占用
  const isPositionOccupied = (column, arrayOfWires) => {
    try {
      // 获取当前电路的门数据
      const circuitWithGates = addProcessedGates(quantumCircuit)
      const gates = circuitWithGates.newGates()

      // 如果列不存在，说明未被占用
      if (!gates[column] || gates[column].length === 0) {
        return false
      }

      // 检查该列中的门是否与要添加的门有量子比特冲突
      const columnGates = gates[column]
      for (let i = 0; i < columnGates.length; i++) {
        const existingQubits = columnGates[i].qubits
        // 检查是否有交集（即量子比特冲突）
        const intersection = existingQubits.filter((q) =>
          arrayOfWires.includes(q),
        )
        if (intersection.length > 0) {
          return true // 存在冲突，位置被占用
        }
      }

      return false // 无冲突，位置未被占用
    } catch (error) {
      console.error('检查位置占用失败:', error)
      return false
    }
  }

  // 处理添加门到电路
  const handleAddGateToCircuit = (gateData) => {
    console.log('=== handleAddGateToCircuit 开始 ===')
    console.log('门数据:', gateData)
    console.log('quantumCircuit 存在:', !!quantumCircuit)

    if (!quantumCircuit) {
      messageApi.open({
        type: 'warning',
        content: '量子电路正在初始化中，请稍候...',
      })
      return
    }

    // 判断是从工具栏拖拽还是从电路内部拖拽
    const isDraggedFromCircuit = gateData.isDragged === true
    console.log('是否从电路拖拽:', isDraggedFromCircuit)
    console.log('门ID:', gateData.id)
    console.log('原始量子比特索引:', gateData.originalQubitIndex)

    // 如果是从电路内部拖拽，先删除原位置的门（但不更新状态）
    if (
      isDraggedFromCircuit &&
      gateData.id &&
      gateData.originalQubitIndex !== undefined
    ) {
      console.log('尝试删除原位置的门...')
      const deleteSuccess = handleDeleteGate(
        {
          gate: gateData,
          qubitIndex: gateData.originalQubitIndex,
        },
        true, // skipUpdate = true，暂不更新状态
      )

      console.log('删除结果:', deleteSuccess)

      if (!deleteSuccess) {
        messageApi.open({
          type: 'error',
          content: '移动门失败：无法删除原位置的门',
        })
        return
      }
    }

    let name, qubits, arrayOfWires, column, row

    if (isDraggedFromCircuit) {
      // 从电路内部拖拽的门
      name = gateData.name
      row = gateData.row || 0
      column = gateData.column

      // 使用原始门的 qubits 信息
      const originalQubits = gateData.qubits || []
      const minQubit = Math.min(...originalQubits)

      // 计算相对于新行的 qubits
      // 将原始门移动到新的行位置
      arrayOfWires = originalQubits.map((q) => q - minQubit + row)
    } else {
      // 从工具栏拖拽的门
      name = gateData.name
      const bit = gateData.bit || 1
      row = gateData.row || 0
      column = gateData.column
      qubits = gateData.qubits || Array.from({ length: bit }, (_, i) => i)

      // 计算要操作的量子比特线
      arrayOfWires = qubits.map((q) => row + q)
    }

    // 确保量子比特索引在有效范围内
    const maxQubit = Math.max(...arrayOfWires)
    if (maxQubit >= lineNumber) {
      messageApi.open({
        type: 'warning',
        content: `量子比特索引超出范围 (最大: ${lineNumber - 1})`,
      })
      return
    }

    // 2. 检查是否需要插入新列
    const needsNewColumn = column >= quantumCircuit.numCols() // 列索引超出当前列数
    const isOccupied = isPositionOccupied(column, arrayOfWires) // 目标位置被占用

    try {
      // 3. 执行插入操作
      if (needsNewColumn) {
        // 需要新列：在指定位置插入新列
        quantumCircuit.insertColumn(column)
        console.log('已插入新列')
      } else if (isOccupied) {
        // 位置被占用：在当前列之前插入新列
        quantumCircuit.insertColumn(column)
        console.log('检测到位置冲突，已在前方插入新列')
      }

      // 4. 添加门到电路
      quantumCircuit.addGate(name, column, arrayOfWires)

      // 5. 统一更新电路状态（删除+添加后一次性更新）
      updateCircuitState(quantumCircuit)

      const actionText = isDraggedFromCircuit ? '门移动成功' : '门添加成功'
      messageApi.open({
        type: 'success',
        content: actionText,
      })

      // 6. 成功后清理预览状态
      if (isDraggedFromCircuit) {
        setIsDragging(false)
        setDragPreviewData(null)
      }
    } catch (error) {
      console.error('添加门失败:', error)
      messageApi.open({
        type: 'error',
        content: `操作失败: ${error.message}`,
      })

      // 失败时也清理预览
      setIsDragging(false)
      setDragPreviewData(null)
    }
  }

  // 处理删除门
  const handleDeleteGate = (gateInfo, skipUpdate = false) => {
    if (!quantumCircuit || !gateInfo?.gate) {
      messageApi.open({
        type: 'warning',
        content: '无效的删除操作',
      })
      return false
    }

    try {
      const { gate, qubitIndex } = gateInfo

      // 检查门是否有ID
      if (!gate.id) {
        messageApi.open({
          type: 'warning',
          content: '门缺少ID，无法删除',
        })
        console.warn('门数据缺少ID:', gate)
        return false
      }

      console.log('删除门 ID:', gate.id, '跳过更新:', skipUpdate)

      // 使用门的ID从电路中删除
      quantumCircuit.removeGate(gate.id)

      // 根据参数决定是否立即更新电路状态
      if (!skipUpdate) {
        updateCircuitState(quantumCircuit)
      }

      return true
    } catch (error) {
      console.error('删除门失败:', error)
      if (!skipUpdate) {
        messageApi.open({
          type: 'error',
          content: `删除门失败: ${error.message}`,
        })
      }
      return false
    }
  }

  // 处理导入QASM
  const handleImportQasm = (qasmCode) => {
    if (!quantumCircuit) {
      messageApi.open({
        type: 'warning',
        content: '电路未初始化',
      })
      return
    }

    // TODO: 实现QASM导入功能
    console.log('导入QASM:', qasmCode)
    messageApi.open({
      type: 'info',
      content: 'QASM导入功能待实现',
    })
  }

  // 处理工具栏拖拽开始
  const handleToolbarDragStart = () => {
    setIsDragging(true)
  }

  // 处理工具栏拖拽结束
  const handleToolbarDragEnd = () => {
    // 延迟清理，确保 Circuit 组件先处理完 mouseup 事件
    setTimeout(() => {
      setIsDragging(false)
      setDragPreviewData(null)
    }, 150)
  }

  // 处理工具栏拖拽预览更新
  const handleToolbarDragPreviewUpdate = (previewData) => {
    setDragPreviewData((prev) => ({
      ...(prev || {}),
      ...previewData,
    }))
  }

  // 处理门拖拽开始（从电路中）
  const handleGateDragStart = (dragData) => {
    setIsDragging(true)
    console.log('门拖拽开始:', dragData)

    // 设置拖拽预览数据
    if (dragData?.gate && window.draggedGateData) {
      setDragPreviewData({
        ...window.draggedGateData,
        qubits: window.draggedGateData.qubits || [0],
        mouseX: dragData.startPos?.x || 0,
        mouseY: dragData.startPos?.y || 0,
        x: dragData.startPos?.x || 0,
        y: dragData.startPos?.y || 0,
      })
    }
  }

  // 处理门拖拽移动
  const handleGateDragMove = (dragData) => {
    // 更新拖拽预览位置
    if (dragData?.currentPos && dragPreviewData) {
      document.body.style.cursor = 'grab'
      setDragPreviewData((prev) => ({
        ...prev,
        mouseX: dragData.currentPos.x,
        mouseY: dragData.currentPos.y,
        x: dragData.currentPos.x,
        y: dragData.currentPos.y,
      }))
    }
  }

  // 处理门拖拽结束
  const handleGateDragEnd = (dragData) => {
    console.log('门拖拽结束:', dragData)
    document.body.style.cursor = 'default'
    // 延迟清理预览状态，确保 Circuit 的 mouseup 先执行完成
    setTimeout(() => {
      setIsDragging(false)
      setDragPreviewData(null)
    }, 200)
  }

  // 处理运行电路
  const handleRunCircuit = async () => {
    if (!quantumCircuit) {
      messageApi.open({
        type: 'warning',
        content: '电路未初始化',
      })
      return
    }

    if (!qasm || qasm.trim() === '') {
      messageApi.open({
        type: 'warning',
        content: '电路代码为空，请先添加量子门',
      })
      return
    }

    setIsRunning(true)

    try {
      // 调用后端 API 运行电路
      const shots = activeTemplate?.shots || (lineNumber >= 20 ? 128 : 1024)
      const response = await runQuantumCircuit({
        qasm_code: qasm,
        shots,
        backend: 'aer_simulator', // 使用模拟器
      })

      console.log('运行结果:', response)

      // httpCamel 直接返回 result 部分
      if (response && response.success) {
        // 处理返回数据，兼容不同的命名格式
        const circuitInfo = response.circuitInfo || response.circuit_info || {}
        const mostProbableState =
          response.mostProbableState || response.most_probable_state || 'N/A'

        // 设置运行结果
        setRunResult({
          shots: response.shots || shots,
          counts: response.counts || {},
          probabilities: response.probabilities || {},
          mostProbableState: mostProbableState,
          circuitInfo: {
            numQubits:
              circuitInfo.numQubits || circuitInfo.num_qubits || lineNumber,
            numClbits:
              circuitInfo.numClbits || circuitInfo.num_clbits || lineNumber,
            depth: circuitInfo.depth || quantumCircuit.numCols(),
            size: circuitInfo.size || 0,
          },
          backend: response.backend,
        })

        messageApi.open({
          type: 'success',
          content: '电路运行成功',
        })
      } else {
        throw new Error(response?.message || '运行失败')
      }
    } catch (error) {
      console.error('运行电路失败:', error)
      messageApi.open({
        type: 'error',
        content: `运行失败: ${
          error.response?.data?.message || error.message || '请检查网络连接'
        }`,
      })
    } finally {
      setIsRunning(false)
    }
  }

  // 处理重置电路
  const handleResetCircuit = () => {
    Modal.confirm({
      title: '确认重置',
      content: '确定要重置量子电路吗？这将清除所有已添加的量子门。',
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        await initializeCircuit()
        setRunResult(null)
        messageApi.open({
          type: 'success',
          content: '电路已重置',
        })
      },
    })
  }

  const circuitDensityClass =
    lineNumber >= 20 ? 'many-qubits' : lineNumber >= 12 ? 'medium-qubits' : ''
  const centerLayoutStyle = {
    '--circuit-area-height': `${lineNumber >= 20 ? 320 : lineNumber >= 12 ? 360 : 420}px`,
    '--result-area-height': `${lineNumber >= 20 ? 260 : lineNumber >= 12 ? 240 : 220}px`,
  }

  return (
    <div
      className={`quantum-code-page ${isDragging ? 'dragging' : ''} ${circuitDensityClass}`}
    >
      {messageContextHolder}
      {/* 加载遮罩 */}
      {isLoading && (
        <div className="loading-overlay">
          <Spin size="large" tip="正在初始化量子电路..." />
        </div>
      )}

      {/* 主要内容区域 */}
      <div className="quantum-code-workspace">
        {/* 左侧工具栏 */}
        <div className="left-panel">
          <div className="panel-header">
            <h3>量子门工具栏</h3>
            {isLoading && <span className="loading-badge">加载中...</span>}
          </div>
          <div className="panel-content">
            <QuantumToolbar
              onDragStart={handleToolbarDragStart}
              onDragEnd={handleToolbarDragEnd}
              onDragPreviewUpdate={handleToolbarDragPreviewUpdate}
              disabled={isLoading}
            />
          </div>
        </div>

        {/* 中间电路显示区域 */}
        <div className="center-panel">
          <div className="panel-header">
            <h3>电路可视化</h3>
            <div className="panel-actions">
              <Button
                type="primary"
                onClick={handleRunCircuit}
                disabled={isLoading || isRunning}
                loading={isRunning}
                icon={!isRunning && <PlayCircleOutlined />}
              >
                {isRunning ? '运行中...' : '运行'}
              </Button>
              <Button
                onClick={handleResetCircuit}
                disabled={isLoading || isRunning}
                icon={<ReloadOutlined />}
              >
                重置
              </Button>
            </div>
          </div>
          <div className="panel-content center-content" style={centerLayoutStyle}>
            <div className="template-panel">
              <div className="template-controls">
                <Select
                  value={selectedTemplateKey}
                  onChange={setSelectedTemplateKey}
                  options={QASM_TEMPLATES.map((template) => ({
                    value: template.key,
                    label: `${template.name} (${template.qubits}bit)`,
                  }))}
                  disabled={isLoading || isRunning}
                  className="template-select"
                />
                <Button
                  icon={<FileTextOutlined />}
                  onClick={handleLoadTemplate}
                  disabled={isLoading || isRunning}
                >
                  加载模板
                </Button>
              </div>
              <div className="template-meta">
                {getTemplateByKey(selectedTemplateKey).description}
              </div>
            </div>
            {/* 电路图区域 */}
            <div
              className={`circuit-area ${runResult ? 'with-results' : ''} ${circuitDensityClass}`}
            >
              <Circuit
                ref={circuitRef}
                lineNumber={lineNumber}
                circuitGates={circuitGates}
                dragMode={isDragging}
                onAddGate={handleAddGateToCircuit}
                onDeleteGate={handleDeleteGate}
                onGateDragStart={handleGateDragStart}
                onGateDragMove={handleGateDragMove}
                onGateDragEnd={handleGateDragEnd}
              />
            </div>

            {/* 运行结果显示区域 */}
            {runResult && (
              <div className="result-area">
                <div className="result-header">
                  <h3>运行结果</h3>
                  <Button size="small" onClick={() => setRunResult(null)}>
                    关闭
                  </Button>
                </div>
                <div className="result-content">
                  <div className="result-info">
                    <div className="info-item">
                      <span className="label">测量次数:</span>
                      <span className="value">{runResult.shots}</span>
                    </div>
                    <div className="info-item">
                      <span className="label">量子比特数:</span>
                      <span className="value">
                        {runResult.circuitInfo.numQubits}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="label">电路深度:</span>
                      <span className="value">
                        {runResult.circuitInfo.depth}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="label">最可能状态:</span>
                      <span className="value">
                        {runResult.mostProbableState}
                      </span>
                    </div>
                  </div>
                  <div className="result-chart">
                    <QuantumResultChart runResult={runResult} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 右侧编辑器区域 */}
        <div className="right-panel">
          <div className="panel-header">
            <h3>代码编辑器</h3>
            <div className="editor-tabs">
              <span className="tab active">OpenQASM</span>
            </div>
          </div>
          <div className="panel-content">
            <CodeEditor
              qasm={qasm}
              updateCircuitState={updateCircuitState}
              quantumCircuit={quantumCircuit}
            />
          </div>
        </div>
      </div>

      {/* 底部状态栏 */}
      <div className="status-bar">
        <div className="status-left">
          <span className="status-item">
            <span className="icon">{isLoading ? '⏳' : '✓'}</span>
            {isLoading ? '初始化中...' : '就绪'}
          </span>
          <span className="status-item">量子比特: {lineNumber}</span>
          <span className="status-item">经典比特: {lineNumber}</span>
          {isDragging && (
            <span className="status-item">
              <span className="icon">⟳</span>
              拖拽中...
            </span>
          )}
        </div>
        <div className="status-right">
          <span className="status-item">
            <span className="icon">🕐</span>
            最后更新: {currentTime}
          </span>
        </div>
      </div>

      {/* 统一的拖拽预览组件 */}
      {isDragging && dragPreviewData && (
        <DragPreview
          dragPreview={dragPreviewData}
          dragMode={isDragging}
          dragCurrentPos={{
            x: dragPreviewData.x || dragPreviewData.mouseX || 0,
            y: dragPreviewData.y || dragPreviewData.mouseY || 0,
          }}
        />
      )}
    </div>
  )
}
