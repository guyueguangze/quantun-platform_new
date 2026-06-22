import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Spin, Table, Tag, message } from 'antd'
import {
  BarChartOutlined,
  CheckCircleOutlined,
  ClearOutlined,
  ClockCircleOutlined,
  CodeOutlined,
  ExperimentOutlined,
  HolderOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import Circuit from '@/components/Circuit/Circuit'
import QuantumToolbar from '@/components/QuantumToolbar/QuantumToolbar'
import CodeEditor from '@/components/CodeEditor/CodeEditor'
import DragPreview from '@/components/Circuit/DragPrevew'
import { loadQuantumCircuit, addProcessedGates } from '@/views/QuantumCode/quantumCircuitUtils'
import targetCircuitImage from '@/assets/images/test_citcuit.png'
import './index.less'

const REAL_TASK_QASM = `OPENQASM 2.0;
include "qelib1.inc";
qreg q[5];
creg c[5];
h q[0];
h q[1];
cx q[0],q[1];
x q[3];
x q[4];`

const REAL_TASK_STEPS = ['H q[0]', 'H q[1]', 'CX q[0] -> q[1]', 'X q[3]', 'X q[4]']
const REAL_TASK_GATE_COUNT = REAL_TASK_STEPS.length

const METHOD_META = {
  realDrag: {
    label: '真实拖拽',
    color: 'orange',
  },
  realQasm: {
    label: '真实输入 QASM',
    color: 'volcano',
  },
}

const INITIAL_REAL_TEST = {
  mode: 'idle',
  startedAt: null,
  typedChars: REAL_TASK_QASM.length,
  pasteDetected: false,
}

const round = (value) =>
  Number.isFinite(value) ? Number(value).toFixed(value >= 100 ? 1 : 2) : '--'

const formatDuration = (value) => {
  if (!Number.isFinite(value)) return '--'
  if (value >= 1000) {
    return `${(value / 1000).toFixed(value >= 10000 ? 1 : 2)} s`
  }
  return `${round(value)} ms`
}

const waitForPaint = () =>
  new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(resolve)
    })
  })

const normalizeGateName = (name) => name.trim().toLowerCase()

const parseQasmToOperations = (qasmCode) => {
  const lines = qasmCode
    .split(/\r?\n/)
    .map((line) => line.replace(/\/\/.*$/, '').trim())
    .filter(Boolean)

  let qubits = 0
  let cbits = 0
  const operations = []

  lines.forEach((line) => {
    const qregMatch = line.match(/^qreg\s+q\[(\d+)\]\s*;$/i)
    if (qregMatch) {
      qubits = Number(qregMatch[1])
      return
    }

    const cregMatch = line.match(/^creg\s+c\[(\d+)\]\s*;$/i)
    if (cregMatch) {
      cbits = Number(cregMatch[1])
      return
    }

    const measureAllMatch = line.match(/^measure\s+q\s*->\s*c\s*;$/i)
    if (measureAllMatch) {
      const total = qubits || cbits
      for (let index = 0; index < total; index += 1) {
        operations.push({
          name: 'measure',
          wires: [index],
          options: { creg: { name: 'c', bit: index } },
        })
      }
      return
    }

    const measureOneMatch = line.match(
      /^measure\s+q\[(\d+)\]\s*->\s*c\[(\d+)\]\s*;$/i,
    )
    if (measureOneMatch) {
      operations.push({
        name: 'measure',
        wires: [Number(measureOneMatch[1])],
        options: { creg: { name: 'c', bit: Number(measureOneMatch[2]) } },
      })
      return
    }

    const threeQubitMatch = line.match(
      /^([a-z][a-z0-9_]*)\s+q\[(\d+)\]\s*,\s*q\[(\d+)\]\s*,\s*q\[(\d+)\]\s*;$/i,
    )
    if (threeQubitMatch) {
      operations.push({
        name: normalizeGateName(threeQubitMatch[1]),
        wires: [
          Number(threeQubitMatch[2]),
          Number(threeQubitMatch[3]),
          Number(threeQubitMatch[4]),
        ],
        options: {},
      })
      return
    }

    const twoQubitMatch = line.match(
      /^([a-z][a-z0-9_]*)\s+q\[(\d+)\]\s*,\s*q\[(\d+)\]\s*;$/i,
    )
    if (twoQubitMatch) {
      operations.push({
        name: normalizeGateName(twoQubitMatch[1]),
        wires: [Number(twoQubitMatch[2]), Number(twoQubitMatch[3])],
        options: {},
      })
      return
    }

    const paramGateMatch = line.match(
      /^([a-z][a-z0-9_]*)\(([^)]*)\)\s+q\[(\d+)\]\s*;$/i,
    )
    if (paramGateMatch) {
      operations.push({
        name: normalizeGateName(paramGateMatch[1]),
        wires: [Number(paramGateMatch[3])],
        options: {
          params: { value: paramGateMatch[2].trim() },
        },
      })
      return
    }

    const singleQubitMatch = line.match(/^([a-z][a-z0-9_]*)\s+q\[(\d+)\]\s*;$/i)
    if (singleQubitMatch) {
      operations.push({
        name: normalizeGateName(singleQubitMatch[1]),
        wires: [Number(singleQubitMatch[2])],
        options: {},
      })
    }
  })

  const maxWire = operations.reduce(
    (max, operation) => Math.max(max, ...operation.wires),
    -1,
  )

  return {
    qubits: Math.max(qubits, maxWire + 1, 1),
    cbits: Math.max(cbits, qubits),
    operations,
  }
}

const importQasmToCircuit = (qasmCode) =>
  new Promise((resolve, reject) => {
    if (!window.QuantumCircuit) {
      reject(new Error('量子电路库未加载'))
      return
    }

    const importedCircuit = new window.QuantumCircuit()
    importedCircuit.importQASM(qasmCode, (errors) => {
      if (errors && errors.length > 0) {
        reject(new Error('QASM 解析失败'))
        return
      }
      resolve(importedCircuit)
    })
  })

const createEmptyCircuit = ({ qubits, cbits }) => {
  const circuit = new window.QuantumCircuit(qubits)

  if (typeof circuit.createCreg === 'function') {
    circuit.createCreg('c', cbits || qubits)
  }

  return circuit
}

const getCircuitStats = (circuit, fallback) => {
  const gates = addProcessedGates(circuit).newGates()
  const gateCount = gates.reduce((total, column) => total + column.length, 0)
  const lineNumber = circuit?.gates?.length || fallback?.qubits || 1

  return {
    gates,
    gateCount,
    lineNumber,
    depth: typeof circuit.numCols === 'function' ? circuit.numCols() : gates.length,
  }
}

const normalizeOperationName = (name) => {
  const normalizedName = normalizeGateName(name || '')
  return normalizedName === 'cnot' ? 'cx' : normalizedName
}

const normalizeOperations = (operations = []) =>
  operations.map((operation) => ({
    name: normalizeOperationName(operation.name),
    wires: [...(operation.wires || operation.qubits || [])].map(Number),
  }))

const getOperationsFromGateColumns = (gateColumns = []) =>
  gateColumns.flatMap((column = []) =>
    column.map((gate) => ({
      name: normalizeOperationName(gate.name),
      wires: [...(gate.qubits || [])].map(Number),
    })),
  )

const getOperationKey = (operation) => `${operation.name}:${operation.wires.join(',')}`

const areOperationsEqual = (actualOperations, targetOperations) => {
  if (actualOperations.length !== targetOperations.length) return false

  const actualKeys = actualOperations.map(getOperationKey).sort()
  const targetKeys = targetOperations.map(getOperationKey).sort()

  return actualKeys.every((key, index) => key === targetKeys[index])
}

export default function QuantumBenchmark() {
  const [messageApi, messageContextHolder] = message.useMessage()
  const [isLoading, setIsLoading] = useState(true)
  const [displayQasmCode, setDisplayQasmCode] = useState(REAL_TASK_QASM)
  const [quantumCircuit, setQuantumCircuit] = useState(null)
  const [circuitGates, setCircuitGates] = useState([])
  const [lineNumber, setLineNumber] = useState(5)
  const [results, setResults] = useState([])
  const [realTest, setRealTest] = useState(INITIAL_REAL_TEST)
  const [manualGateCount, setManualGateCount] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [dragPreviewData, setDragPreviewData] = useState(null)
  const [timerNow, setTimerNow] = useState(() => performance.now())
  const resultIdRef = useRef(0)

  const realTaskTarget = useMemo(() => parseQasmToOperations(REAL_TASK_QASM), [])

  const latestByMethod = useMemo(() => {
    const latest = {}
    results.forEach((item) => {
      if (!latest[item.method]) {
        latest[item.method] = item
      }
    })
    return latest
  }, [results])

  const latestDrag = latestByMethod.realDrag
  const latestQasm = latestByMethod.realQasm
  const realElapsedMs =
    realTest.startedAt && realTest.mode !== 'idle'
      ? Math.max(0, timerNow - realTest.startedAt)
      : 0

  const conclusion = useMemo(() => {
    if (!latestDrag || !latestQasm) return '等待两项实测'
    if (Math.abs(latestDrag.totalMs - latestQasm.totalMs) < 300) return '两项接近'
    return latestDrag.totalMs < latestQasm.totalMs ? '拖拽更快' : '输入更快'
  }, [latestDrag, latestQasm])

  const improvementLabel = useMemo(() => {
    if (!latestDrag || !latestQasm || latestQasm.totalMs <= 0) return '--'
    const diff = ((latestQasm.totalMs - latestDrag.totalMs) / latestQasm.totalMs) * 100
    return `${diff >= 0 ? '快' : '慢'} ${Math.abs(diff).toFixed(0)}%`
  }, [latestDrag, latestQasm])

  const currentStatus =
    realTest.mode === 'drag'
      ? '拖拽计时中'
      : realTest.mode === 'qasm'
        ? '输入计时中'
        : '待开始'

  useEffect(() => {
    const setup = async () => {
      setIsLoading(true)
      try {
        await loadQuantumCircuit()
        const emptyCircuit = createEmptyCircuit(realTaskTarget)
        await commitCircuit(emptyCircuit, realTaskTarget)
      } catch (error) {
        messageApi.error(error.message || '量子电路初始化失败')
      } finally {
        setIsLoading(false)
      }
    }

    setup()
  }, [])

  useEffect(() => {
    if (realTest.mode === 'idle') return undefined

    setTimerNow(performance.now())
    const timer = window.setInterval(() => {
      setTimerNow(performance.now())
    }, 120)

    return () => window.clearInterval(timer)
  }, [realTest.mode])

  const commitCircuit = async (circuit, fallback) => {
    const stats = getCircuitStats(circuit, fallback)
    setQuantumCircuit(circuit)
    setCircuitGates(stats.gates)
    setLineNumber(stats.lineNumber)
    await waitForPaint()
    return stats
  }

  const recordResult = (result) => {
    resultIdRef.current += 1
    setResults((prev) => [
      {
        id: resultIdRef.current,
        createdAt: new Date().toLocaleTimeString('zh-CN'),
        ...result,
      },
      ...prev,
    ])
  }

  const prepareEmptyCircuit = async () => {
    const emptyCircuit = createEmptyCircuit(realTaskTarget)
    await commitCircuit(emptyCircuit, realTaskTarget)
  }

  const resetExperiment = async () => {
    setIsLoading(true)
    try {
      await loadQuantumCircuit()
      setDisplayQasmCode(REAL_TASK_QASM)
      setRealTest(INITIAL_REAL_TEST)
      setManualGateCount(0)
      setIsDragging(false)
      setDragPreviewData(null)
      await prepareEmptyCircuit()
    } catch (error) {
      messageApi.error(error.message || '重置失败')
    } finally {
      setIsLoading(false)
    }
  }

  const startRealDragTest = async () => {
    setIsLoading(true)
    try {
      await loadQuantumCircuit()
      setDisplayQasmCode(REAL_TASK_QASM)
      setManualGateCount(0)
      await prepareEmptyCircuit()
      setRealTest({
        mode: 'drag',
        startedAt: performance.now(),
        typedChars: REAL_TASK_QASM.length,
        pasteDetected: false,
      })
      messageApi.info('真实拖拽计时开始：拖 5 个门后完成')
    } catch (error) {
      messageApi.error(error.message || '真实拖拽计时启动失败')
    } finally {
      setIsLoading(false)
    }
  }

  const finishRealDragTest = async () => {
    if (realTest.mode !== 'drag' || !realTest.startedAt) return

    if (manualGateCount < REAL_TASK_GATE_COUNT) {
      messageApi.warning(`还需要拖拽 ${REAL_TASK_GATE_COUNT - manualGateCount} 个门`)
      return
    }

    const end = performance.now()
    const stats = quantumCircuit
      ? getCircuitStats(quantumCircuit, realTaskTarget)
      : { depth: 0, lineNumber: realTaskTarget.qubits }
    const currentOperations = getOperationsFromGateColumns(stats.gates || [])
    const targetOperations = normalizeOperations(realTaskTarget.operations)

    if (!areOperationsEqual(currentOperations, targetOperations)) {
      messageApi.warning('请按目标图完成：H q[0]、H q[1]、CX q[0],q[1]、X q[3]、X q[4]')
      return
    }

    recordResult({
      method: 'realDrag',
      qubits: stats.lineNumber,
      gateCount: REAL_TASK_GATE_COUNT,
      depth: stats.depth,
      engineMs: 0,
      totalMs: end - realTest.startedAt,
      note: '手动拖拽 5 个门',
    })
    setRealTest({
      ...INITIAL_REAL_TEST,
      typedChars: displayQasmCode.length,
    })
    messageApi.success('真实拖拽耗时已记录')
  }

  const startRealQasmTest = async () => {
    setIsLoading(true)
    try {
      await loadQuantumCircuit()
      setManualGateCount(0)
      await prepareEmptyCircuit()
      setDisplayQasmCode('')
      setRealTest({
        mode: 'qasm',
        startedAt: performance.now(),
        typedChars: 0,
        pasteDetected: false,
      })
      messageApi.info('真实 QASM 输入计时开始')
    } catch (error) {
      messageApi.error(error.message || '真实输入计时启动失败')
    } finally {
      setIsLoading(false)
    }
  }

  const finishRealQasmTest = async (codeArg) => {
    if (realTest.mode !== 'qasm' || !realTest.startedAt) return

    const code = typeof codeArg === 'string' ? codeArg : displayQasmCode
    if (!code.trim()) {
      messageApi.warning('请先输入 QASM 代码')
      return
    }

    try {
      const target = parseQasmToOperations(code)
      const currentOperations = normalizeOperations(target.operations)
      const targetOperations = normalizeOperations(realTaskTarget.operations)

      if (!areOperationsEqual(currentOperations, targetOperations)) {
        messageApi.warning('请按上方目标 QASM 完成输入')
        return
      }

      const endInput = performance.now()
      const importStart = performance.now()
      const importedCircuit = await importQasmToCircuit(code)
      const stats = await commitCircuit(importedCircuit, target)
      const end = performance.now()

      recordResult({
        method: 'realQasm',
        qubits: stats.lineNumber,
        gateCount: target.operations.length,
        depth: stats.depth,
        engineMs: end - importStart,
        totalMs: end - realTest.startedAt,
        inputMs: endInput - realTest.startedAt,
        note: realTest.pasteDetected ? '检测到粘贴' : '手动输入 5 个门',
      })
      setDisplayQasmCode(code)
      setRealTest({
        ...INITIAL_REAL_TEST,
        typedChars: code.length,
        pasteDetected: false,
      })
      messageApi.success('真实 QASM 输入耗时已记录')
    } catch (error) {
      messageApi.error(error.message || 'QASM 解析失败，检查后再完成计时')
    }
  }

  const handleQasmEditorChange = (value) => {
    const nextValue = value || ''
    const diff = Math.abs(nextValue.length - displayQasmCode.length)
    setDisplayQasmCode(nextValue)

    if (realTest.mode === 'qasm') {
      setRealTest((prev) => ({
        ...prev,
        typedChars: nextValue.length,
        pasteDetected: prev.pasteDetected || diff > 8,
      }))
    }
  }

  const handleToolbarDragStart = () => {
    setIsDragging(true)
  }

  const handleToolbarDragEnd = () => {
    setTimeout(() => {
      setIsDragging(false)
      setDragPreviewData(null)
    }, 150)
  }

  const handleToolbarDragPreviewUpdate = (previewData) => {
    setDragPreviewData((prev) => ({
      ...(prev || {}),
      ...previewData,
    }))
  }

  const handleAddGateToCircuit = async (gateData) => {
    if (!quantumCircuit) return

    if (realTest.mode === 'drag' && manualGateCount >= REAL_TASK_GATE_COUNT) {
      messageApi.warning('已经完成 5 个门，可以点击完成拖拽')
      return
    }

    const bit = gateData.bit || gateData.qubits?.length || 1
    const row = gateData.row || 0
    const column = Number.isFinite(gateData.column) ? gateData.column : -1
    const wires = (gateData.qubits || Array.from({ length: bit }, (_, index) => index)).map(
      (qubit) => row + qubit,
    )

    if (Math.max(...wires) >= lineNumber) {
      messageApi.warning('目标量子比特超出当前线路范围')
      return
    }

    try {
      quantumCircuit.addGate(gateData.name, column, wires, {
        params: gateData.params || {},
      })
      await commitCircuit(quantumCircuit, realTaskTarget)
      if (realTest.mode === 'drag') {
        setManualGateCount((prev) => Math.min(REAL_TASK_GATE_COUNT, prev + 1))
      }
      setIsDragging(false)
      setDragPreviewData(null)
    } catch (error) {
      messageApi.error(error.message || '添加量子门失败')
    }
  }

  const columns = [
    {
      title: '方式',
      dataIndex: 'method',
      width: 126,
      render: (method) => (
        <Tag color={METHOD_META[method]?.color}>{METHOD_META[method]?.label || method}</Tag>
      ),
    },
    {
      title: '耗时',
      dataIndex: 'totalMs',
      width: 100,
      sorter: (a, b) => a.totalMs - b.totalMs,
      render: (value) => formatDuration(value),
    },
    {
      title: '门数',
      dataIndex: 'gateCount',
      width: 64,
    },
    {
      title: '深度',
      dataIndex: 'depth',
      width: 64,
    },
    {
      title: '说明',
      dataIndex: 'note',
      width: 110,
    },
    {
      title: '时间',
      dataIndex: 'createdAt',
      width: 90,
    },
  ]

  return (
    <div className="quantum-benchmark-page real-benchmark-page">
      {messageContextHolder}
      {isLoading && (
        <div className="benchmark-loading">
          <div className="loading-content">
            <Spin size="large" />
            <span>正在准备真实操作环境</span>
          </div>
        </div>
      )}

      <section className="benchmark-header">
        <div>
          <h2>真实操作效率测试</h2>
          <p>
            固定任务为 5bit / 5 gates：拖拽测试记录真实释放 5 个门的时间，
            输入测试记录手动输入同一段 QASM 并生成电路的时间。
          </p>
        </div>
        <div className="benchmark-actions">
          <Button icon={<ReloadOutlined />} onClick={resetExperiment}>
            重置
          </Button>
          <Button icon={<ClearOutlined />} onClick={() => setResults([])}>
            清空结果
          </Button>
        </div>
      </section>

      <section className="real-timer-board">
        <div className={`timer-cell primary ${realTest.mode !== 'idle' ? 'active' : ''}`}>
          <span className="timer-label">
            <ClockCircleOutlined />
            当前计时
          </span>
          <strong>{formatDuration(realElapsedMs)}</strong>
          <small>{currentStatus}</small>
        </div>
        <div className="timer-cell">
          <span className="timer-label">
            <HolderOutlined />
            真实拖拽
          </span>
          <strong>{latestDrag ? formatDuration(latestDrag.totalMs) : '--'}</strong>
          <small>
            {realTest.mode === 'drag'
              ? `${manualGateCount}/${REAL_TASK_GATE_COUNT} gates`
              : '拖 5 个门'}
          </small>
        </div>
        <div className="timer-cell">
          <span className="timer-label">
            <CodeOutlined />
            真实输入
          </span>
          <strong>{latestQasm ? formatDuration(latestQasm.totalMs) : '--'}</strong>
          <small>
            {realTest.mode === 'qasm'
              ? `${realTest.typedChars}/${REAL_TASK_QASM.length} chars`
              : '输入目标 QASM'}
          </small>
        </div>
        <div className="timer-cell highlight">
          <span className="timer-label">
            <ThunderboltOutlined />
            当前结论
          </span>
          <strong>{conclusion}</strong>
          <small>{improvementLabel}</small>
        </div>
      </section>

      <section className="real-action-strip">
        <div className="real-action">
          <div className="action-copy">
            <span className="action-kicker">Drag Test</span>
            <strong>拖拽 5 个门</strong>
            <small>按目标门序拖到电路区，拖满 5 次后结束计时。</small>
            <div className="target-circuit-card">
              <img src={targetCircuitImage} alt="5bit 目标电路图" />
            </div>
          </div>
          <div className="action-controls">
            {realTest.mode === 'drag' ? (
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                onClick={finishRealDragTest}
                disabled={manualGateCount < REAL_TASK_GATE_COUNT}
              >
                完成拖拽
              </Button>
            ) : (
              <Button
                type="primary"
                icon={<PlayCircleOutlined />}
                onClick={startRealDragTest}
                disabled={realTest.mode !== 'idle'}
              >
                开始拖拽
              </Button>
            )}
            <div className="mini-progress">
              <span style={{ width: `${(manualGateCount / REAL_TASK_GATE_COUNT) * 100}%` }} />
            </div>
          </div>
        </div>

        <div className="real-action">
          <div className="action-copy">
            <span className="action-kicker">QASM Test</span>
            <strong>输入目标 QASM</strong>
            <small>开始后编辑器清空，照目标代码输入并完成生成。</small>
            <pre className="target-qasm-card">{REAL_TASK_QASM}</pre>
          </div>
          <div className="action-controls">
            {realTest.mode === 'qasm' ? (
              <Button type="primary" icon={<CheckCircleOutlined />} onClick={() => finishRealQasmTest()}>
                完成输入
              </Button>
            ) : (
              <Button
                type="primary"
                icon={<CodeOutlined />}
                onClick={startRealQasmTest}
                disabled={realTest.mode !== 'idle'}
              >
                开始输入
              </Button>
            )}
            <Tag color={realTest.pasteDetected ? 'volcano' : 'default'}>
              {realTest.pasteDetected ? '检测到粘贴' : `${REAL_TASK_QASM.length} chars`}
            </Tag>
          </div>
        </div>
      </section>

      <section className="benchmark-workspace">
        <aside className="benchmark-left">
          <div className="panel-title">
            <span>拖拽工具</span>
            <Tag color={realTest.mode === 'drag' ? 'processing' : 'blue'}>
              {manualGateCount}/{REAL_TASK_GATE_COUNT}
            </Tag>
          </div>
          <div className="task-panel">
            <span>目标门序</span>
            <div className="task-steps">
              {REAL_TASK_STEPS.map((step) => (
                <Tag key={step} color="cyan">
                  {step}
                </Tag>
              ))}
            </div>
          </div>
          <div className="manual-panel">
            <QuantumToolbar
              onDragStart={handleToolbarDragStart}
              onDragEnd={handleToolbarDragEnd}
              onDragPreviewUpdate={handleToolbarDragPreviewUpdate}
            />
          </div>
        </aside>

        <main className="benchmark-center">
          <div className="panel-title">
            <span>电路预览</span>
            <div className="title-meta">
              <BarChartOutlined />
              depth {quantumCircuit?.numCols?.() || 0}
            </div>
          </div>
          <div className="circuit-preview">
            <Circuit
              lineNumber={lineNumber}
              circuitGates={circuitGates}
              onAddGate={handleAddGateToCircuit}
            />
          </div>
        </main>

        <aside className="benchmark-right">
          <div className="panel-title">
            <span>QASM 输入与结果</span>
            <Tag color="purple">{displayQasmCode.length} chars</Tag>
          </div>
          <div className="qasm-editor-shell">
            <CodeEditor
              qasm={displayQasmCode}
              onChange={handleQasmEditorChange}
              onImportQasm={finishRealQasmTest}
              autoImport={false}
              importButtonText="完成输入"
              disableImportWhenPristine={false}
              importDisabled={realTest.mode !== 'qasm'}
            />
          </div>
          <Table
            rowKey="id"
            columns={columns}
            dataSource={results}
            size="small"
            pagination={false}
            scroll={{ y: 180, x: 560 }}
            className="result-table"
          />
        </aside>
      </section>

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
