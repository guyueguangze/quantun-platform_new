import { useState, useRef, useEffect } from 'react'
import {
  Card,
  Button,
  message,
  Progress,
  Space,
  Tooltip,
  Image,
  Modal,
  Input,
  Switch,
  Upload,
  Table,
  Typography,
} from 'antd'
import {
  SettingOutlined,
  RocketOutlined,
  ExperimentOutlined,
  FolderOpenOutlined,
  SaveOutlined,
  ThunderboltOutlined,
  UploadOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import {
  callPython,
  isPythonFinished,
  getPythonResult,
  saveTemplate,
} from '@/api/quantum'
import { convertQasmToCircuitData } from '@/utils/quantumCircuit'
import ParamsForm from './ParamsForm'
import ResultDisplay from './ResultDisplay'
import TemplateDrawer from './TemplateDrawer'
import dimensionalityReductionBg from '@/assets/application/dimensionality-reduction.jpg'
import noiseParamIcon from '@/assets/icon/noise-params.svg'
import './index.less'

const { Title, Paragraph, Text } = Typography

export default function DimensionalityReduction() {
  const { t } = useTranslation()
  const [messageApi, messageContextHolder] = message.useMessage()
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState(null)
  const [executionTime, setExecutionTime] = useState(null)
  const [templateDrawerOpen, setTemplateDrawerOpen] = useState(false)
  const [savingTemplate, setSavingTemplate] = useState(false)
  const calcingIdRef = useRef(null)
  const pollingTimerRef = useRef(null)

  // 基础参数
  const [params, setParams] = useState({
    rows: 19,
    columns: 20,
    data: [], // 矩阵数据
  })

  const [currentStep, setCurrentStep] = useState(0)
  const [bruit, setBruit] = useState(1) // 含噪参数，1为含噪，0为不含噪

  // 处理参数更改
  const handleParamsChange = (newParams) => {
    setParams(newParams)
  }

  // 重置参数
  const handleReset = () => {
    setParams({
      rows: 1,
      columns: 1,
      data: [],
    })
    setResults(null)
    setExecutionTime(null)
    setBruit(1)
  }

  // 应用模板参数
  const handleApplyTemplate = (templateParams) => {
    // 兼容旧格式（n, m）和新格式（rows, columns）
    const rows = templateParams.rows || templateParams.n || 1
    const columns = templateParams.columns || templateParams.m || 1

    // 应用模板参数，但不包含 data，让 ParamsForm 重新生成
    setParams({
      rows,
      columns,
      data: [], // 清空数据，让 ParamsForm 重新生成
    })
    messageApi.open({
      type: 'success',
      content: t('dimensionalityReduction.template_loaded'),
    })
  }

  // 保存当前参数为模板
  const handleSaveAsTemplate = async () => {
    // 直接保存，不弹窗，自动生成模板名称
    const templateName = `${
      t('dimensionalityReduction.template_prefix') || '模板'
    }-${new Date().toISOString()}`
    setSavingTemplate(true)
    try {
      // 只保存必要的参数，不保存 data 数据
      const templateParams = {
        rows: params.rows,
        columns: params.columns,
        // 兼容旧格式
        n: params.rows,
        m: params.columns,
      }
      console.log('准备保存模板:', {
        type: 31,
        name: templateName,
        param: templateParams,
      })
      const result = await saveTemplate({
        type: 31, // 数据降维类型
        name: templateName,
        param: JSON.stringify(templateParams),
      })
      console.log('保存模板成功:', result)
      messageApi.open({
        type: 'success',
        content: t('dimensionalityReduction.saveSuccess'),
      })
    } catch (error) {
      console.error('保存模板失败:', error)
      messageApi.open({
        type: 'error',
        content: error.message || t('dimensionalityReduction.saveFailed'),
      })
    } finally {
      setSavingTemplate(false)
    }
  }

  // 轮询获取结果
  const pollResults = async (requestId) => {
    try {
      const checkResult = async () => {
        try {
          const isFinished = await isPythonFinished({ requestId })
          if (isFinished === 2) {
            // 执行成功，获取结果
            const response = await getPythonResult({ requestId })

            // 解析字符串格式的响应
            let parsedResponse = response
            if (typeof response === 'string') {
              try {
                parsedResponse = JSON.parse(response)

                console.log('parsedResponse', parsedResponse)
              } catch (e) {
                console.error('解析响应失败:', e)
              }
            }

            // 兼容新旧数据格式：新格式使用 matrix 字段，旧格式使用 data 字段
            let processedResponse = parsedResponse
            if (parsedResponse) {
              // 获取数据数组：优先使用 matrix，如果不存在则使用 data
              const dataArray = parsedResponse.matrix || parsedResponse.data

              if (dataArray && Array.isArray(dataArray)) {
                // 将字符串数组转换为数字数组
                const numericData = dataArray.map((row) =>
                  row.map((val) =>
                    typeof val === 'string' ? parseFloat(val) : val
                  )
                )

                // 统一使用 data 字段，保留其他所有字段
                processedResponse = {
                  ...parsedResponse,
                  data: numericData,
                }
              }

              // 处理量子电路数据（如果有 QASM 代码）
              if (parsedResponse.qasm) {
                try {
                  const circuitResult = await convertQasmToCircuitData(
                    parsedResponse.qasm
                  )
                  if (circuitResult.success) {
                    // 将电路数据添加到响应中
                    processedResponse = {
                      ...processedResponse,
                      circuitData: {
                        circuitGates: circuitResult.circuitGates,
                        numQubits: circuitResult.numQubits,
                        numColumns: circuitResult.numColumns,
                      },
                    }
                    console.log('量子电路数据转换成功:', circuitResult)
                  }
                } catch (error) {
                  console.error('量子电路转换失败:', error)
                  // 转换失败不影响主流程，继续显示其他结果
                }
              }
            }

            setResults(processedResponse)
            setProgress(100)
            setLoading(false)
            messageApi.open({
              type: 'success',
              content: t('dimensionalityReduction.running_success'),
            })
            pollingTimerRef.current = null
          } else if (isFinished === 3) {
            // 执行失败
            setLoading(false)
            messageApi.open({
              type: 'error',
              content: t('dimensionalityReduction.running_failed'),
            })
            setResults(null)
            pollingTimerRef.current = null
          } else {
            // 执行中（包括 0:等待中, 1:执行中），继续轮询
            pollingTimerRef.current = setTimeout(() => {
              checkResult()
            }, 2000)
          }
        } catch (error) {
          setLoading(false)
          messageApi.open({
            type: 'error',
            content:
              error.message || t('dimensionalityReduction.running_failed'),
          })
          pollingTimerRef.current = null
        }
      }
      checkResult()
    } catch (error) {
      setLoading(false)
      messageApi.open({
        type: 'error',
        content: error.message || t('dimensionalityReduction.running_failed'),
      })
      pollingTimerRef.current = null
    }
  }

  // 运行算法
  const handleRun = async () => {
    // 参数验证
    if (params.rows < 1 || params.columns < 1) {
      messageApi.open({
        type: 'warning',
        content: t('dimensionalityReduction.invalid_matrix_size'),
      })
      return
    }

    setLoading(true)
    setProgress(10)
    setResults(null)
    setCurrentStep(0)

    // 清理之前的轮询定时器
    if (pollingTimerRef.current) {
      clearTimeout(pollingTimerRef.current)
      pollingTimerRef.current = null
    }

    try {
      // 使用 params.data 作为矩阵数据
      let matrixData = params.data || []

      // 如果数据为空或长度不匹配，则生成随机矩阵
      if (matrixData.length === 0 || matrixData.length !== params.rows) {
        matrixData = Array.from({ length: params.rows }, () =>
          Array.from({ length: params.columns }, () =>
            Math.floor(Math.random() * 2000 - 1000)
          )
        )
        // 更新 params.data，以便 ResultDisplay 可以使用
        setParams({ ...params, data: matrixData })
      }

      // 构造矩阵字符串
      const matrixList = []
      matrixData.forEach((row) => {
        if (row && row.length > 0) {
          matrixList.push(`[${row.join(',')}]`)
        }
      })

      const requestData = {
        n: params.rows,
        m: params.columns,
        type: 31, // 数据降维类型
        initData: matrixData,
        matrix: `[${matrixList.join(',')}]`,
        bruit: bruit,
      }

      setProgress(30)
      setCurrentStep(1)

      const response = await callPython({ param: JSON.stringify(requestData) })
      const requestId = response

      calcingIdRef.current = requestId
      setProgress(50)
      setCurrentStep(2)

      // 开始轮询
      pollResults(requestId)
    } catch (error) {
      setLoading(false)
      messageApi.open({
        type: 'error',
        content:
          error.message || t('dimensionalityReduction.algorithm_submit_failed'),
      })
    }
  }
  const [citcuitData, setCitcuitData] = useState([[], [], [], [], []])
  // 组件卸载时清理定时器
  useEffect(() => {
    // const qasm = `OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[5];\ncreg c[5];\nreset q[0];\nu3(1.1582191326933917,0,0) q[0];\nreset q[1];\nu3(1.2856423046641126,0,0) q[1];\nreset q[2];\nu3(0.770378503691373,0,0) q[2];\nreset q[3];\nu3(0.5926969605189604,0,0) q[3];\nreset q[4];\nu3(0.8765037514982748,0,0) q[4];\nu3(0,0,-3*pi/8) q[4];\ncx q[4],q[3];\nu3(0.5926969605189604,0,0) q[3];\nu3(0,0,0) q[3];\ncx q[4],q[3];\nu3(0,0,-pi/8) q[3];\ncx q[3],q[2];\nu3(0.007919556536018502,0,0) q[2];\ncx q[4],q[2];\nu3(0.007919556536018502,0,0) q[2];\ncx q[3],q[2];\nu3(0.770378503691373,0,0) q[2];\nu3(0,0,0) q[2];\ncx q[3],q[2];\nu3(0,0,-pi/8) q[2];\ncx q[4],q[2];\nu3(0,0,-pi/4) q[2];\ncx q[3],q[2];\nu3(0,0,-pi/8) q[2];\ncx q[2],q[1];\nu3(0.24156323574581484,0,0) q[1];\ncx q[3],q[1];\nu3(0.26544713299969364,0,0) q[1];\ncx q[2],q[1];\nu3(0.07377445610658456,0,0) q[1];\ncx q[4],q[1];\nu3(-0.31336653101511525,0,0) q[1];\ncx q[2],q[1];\nu3(-0.1216938541220062,0,0) q[1];\ncx q[3],q[1];\nu3(-0.14557775137588502,0,0) q[1];\ncx q[2],q[1];\nu3(0.8985013175424127,0,0) q[1];\nu3(0,0,-pi/8) q[1];\ncx q[2],q[1];\nu3(0,0,0) q[1];\ncx q[3],q[1];\nu3(0,0,pi/8) q[1];\ncx q[2],q[1];\nu3(0,0,0) q[1];\ncx q[4],q[1];\nu3(0,0,pi/8) q[1];\ncx q[2],q[1];\nu3(0,0,pi/4) q[1];\ncx q[3],q[1];\nu3(0,0,pi/8) q[1];\ncx q[2],q[1];\nu3(0,0,0) q[1];\ncx q[1],q[0];\nu3(0.08452129136090136,0,0) q[0];\ncx q[2],q[0];\nu3(-0.038961839057878256,0,0) q[0];\ncx q[1],q[0];\nu3(0.18631445893570026,0,0) q[0];\ncx q[3],q[0];\nu3(0.2754200408233425,0,0) q[0];\ncx q[1],q[0];\nu3(0.21226579707697507,0,0) q[0];\ncx q[2],q[0];\nu3(0.15954637158300816,0,0) q[0];\ncx q[1],q[0];\nu3(0.41228933803226936,0,0) q[0];\ncx q[4],q[0];\nu3(-0.11542040018994801,0,0) q[0];\ncx q[1],q[0];\nu3(0.03237982786370394,0,0) q[0];\ncx q[2],q[0];\nu3(0.08509925335767088,0,0) q[0];\ncx q[1],q[0];\nu3(-0.25228969739887486,0,0) q[0];\ncx q[3],q[0];\nu3(-0.34139527928651714,0,0) q[0];\ncx q[1],q[0];\nu3(-0.16612838277718245,0,0) q[0];\ncx q[2],q[0];\nu3(-0.042645252358402885,0,0) q[0];\ncx q[1],q[0];\nu3(0.6305093944711742,0,0) q[0];\nu3(0,0,pi/8) q[0];\ncx q[1],q[0];\nu3(0,0,-pi/8) q[0];\ncx q[2],q[0];\nu3(0,0,-pi/4) q[0];\ncx q[1],q[0];\nu3(0,0,-pi/4) q[0];\ncx q[3],q[0];\nu3(0,0,pi/8) q[0];\ncx q[1],q[0];\nu3(0,0,-pi/8) q[0];\ncx q[2],q[0];\nu3(0,0,0) q[0];\ncx q[1],q[0];\nu3(0,0,0) q[0];\ncx q[4],q[0];\nu3(0,0,-pi/8) q[0];\ncx q[1],q[0];\nu3(0,0,pi/8) q[0];\ncx q[2],q[0];\nu3(0,0,0) q[0];\ncx q[1],q[0];\nu3(0,0,0) q[0];\ncx q[3],q[0];\nu3(0,0,-3*pi/8) q[0];\ncx q[1],q[0];\nu3(0,0,-pi/8) q[0];\ncx q[2],q[0];\nu3(0,0,0) q[0];\ncx q[1],q[0];\nu3(0,0,0) q[0];\nu3(4.381692553882582,-0.9790625982780766,0.9790625982780766) q[1];\nu3(0,0,pi/2) q[1];\nu3(pi/2,0,pi) q[1];\nu3(0,0,pi/4) q[1];\nu3(pi/2,0,pi) q[2];\ncx q[0],q[2];\nu3(pi,pi/2,pi/2) q[0];\nu3(pi/2,6.0990755645863075,5.611645507023389) q[0];\nu3(pi/2,0,pi) q[2];\nu3(0,0,4.782381792256834) q[3];\nu3(0,0,pi/2) q[3];\nu3(0,0,-pi/2) q[4];\nu3(pi/2,-pi/2,pi/2) q[4];\nu3(0,0,pi/2) q[4];\ncx q[4],q[3];\nu3(-3.06500801258003,0,0) q[3];\nu3(-3.06500801258003,0,0) q[4];\ncx q[4],q[3];\nu3(0,0,-pi/2) q[3];\nu3(0,0,-4.782381792256834) q[3];\ncx q[3],q[1];\nu3(0,0,-pi/4) q[1];\nu3(pi/2,0,pi) q[1];\nu3(0,0,-pi/2) q[1];\nu3(4.763205750057398,0.6567560271723107,-0.6567560271723107) q[1];\nu3(pi,pi/2,pi/2) q[1];\nu3(pi/2,0,pi) q[3];\nu3(0,0,-pi/2) q[4];\nu3(-pi/2,-pi/2,pi/2) q[4];\nu3(0,0,pi/2) q[4];\nu3(2.0227619311481257,0,0) q[4];\ncx q[2],q[4];\nu3(-2.0227619311481257,0,0) q[4];\ncx q[2],q[4];\nu3(0,0,pi/4) q[2];\nu3(pi/2,0,pi) q[4];\ncx q[2],q[4];\nu3(0,0,-pi/4) q[4];\ncx q[2],q[4];\nu3(0,0,2.1458615735486934) q[2];\ncx q[2],q[3];\nu3(0,0,-2.1458615735486934) q[3];\ncx q[2],q[3];\nu3(pi,pi/2,pi/2) q[2];\nu3(0,0,2.1458615735486934) q[3];\nu3(0,0,0.8163208934104896) q[3];\nu3(0,0,pi/4) q[4];\nu3(pi/2,0,pi) q[4];\nu3(0,0,pi/2) q[4];\ncx q[0],q[4];\nu3(-2.3397393176716945,0,0) q[4];\ncx q[0],q[4];\ncx q[1],q[0];\nu3(pi/2,0,pi) q[1];\ncx q[0],q[1];\nu3(0,0,-pi/4) q[1];\nu3(2.3397393176716945,-pi/2,0) q[4];\ncx q[4],q[1];\nu3(0,0,pi/4) q[1];\ncx q[0],q[1];\nu3(0,0,pi/4) q[0];\nu3(0,0,-pi/4) q[1];\ncx q[4],q[1];\nu3(0,0,pi/4) q[1];\nu3(pi/2,0,pi) q[1];\ncx q[4],q[0];\nu3(0,0,-pi/4) q[0];\nu3(0,0,pi/4) q[4];\ncx q[4],q[0];\ncx q[1],q[0];\nmeasure q[0] -> c[0];\nmeasure q[1] -> c[1];\nmeasure q[2] -> c[2];\nmeasure q[3] -> c[3];\nmeasure q[4] -> c[4];\n`

    // // 测试导入QASM代码
    // const testQasmImport = async () => {
    //   try {
    //     console.log('开始测试QASM导入...')
    //     console.log('QASM代码长度:', qasm.length)

    //     const result = await convertQasmToCircuitData(qasm)
    //     setCitcuitData(result.circuitGates)

    //     console.log('✅ QASM导入成功！')
    //     console.log('量子比特数:', result.numQubits)
    //     console.log('电路列数:', result.numColumns)
    //     console.log('电路门数据:', result.circuitGates)
    //     console.log('完整结果:', result)

    //     message.success(
    //       `QASM导入成功！量子比特数: ${result.numQubits}, 电路列数: ${result.numColumns}`
    //     )
    //   } catch (error) {
    //     console.error('❌ QASM导入失败:', error)
    //     message.error('QASM导入失败: ' + error.message)
    //   }
    // }

    // // 延迟执行测试，确保组件完全加载
    // const timer = setTimeout(() => {
    //   testQasmImport()
    // }, 1000)

    return () => {
      if (pollingTimerRef.current) {
        clearTimeout(pollingTimerRef.current)
      }
    }
  }, [])

  return (
    <div className="dimensionality-reduction-page">
      {messageContextHolder}
      {/* 页面头部 */}
      <Card className="page-header-card" bordered={false}>
        <div className="header-section">
          <div className="header-title">
            <ThunderboltOutlined className="title-icon" />
            <div className="header-text">
              <h2>{t('dimensionalityReduction.title')}</h2>
              <p>{t('dimensionalityReduction.subtitle')}</p>
            </div>
          </div>
          <div className="header-image">
            <Image
              src={dimensionalityReductionBg}
              alt={t('dimensionalityReduction.title')}
              preview
              fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
            />
          </div>
        </div>

        <div className="algorithm-description">
          <Paragraph>
            {t('dimensionalityReduction.algorithmDescription')}
          </Paragraph>

          <div className="example-section">
            <h5>
              <InfoCircleOutlined /> {t('dimensionalityReduction.exampleTitle')}
            </h5>
            <div className="example-list">
              <div className="example-item">
                <Text className="bullet">1.</Text>
                <Text className="content">
                  {t('dimensionalityReduction.exampleInput')}
                </Text>
              </div>
              <div className="example-item">
                <Text className="bullet">2.</Text>
                <Text className="content">
                  {t('dimensionalityReduction.exampleProcess')}，
                  {t('dimensionalityReduction.exampleOutput')}
                </Text>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* 主要内容区 */}
      <div className="main-content">
        {/* 左侧参数配置 */}
        <Card className="config-card" bordered={false}>
          <div
            className="card-title"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 12,
              marginBottom: 16,
              paddingBottom: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <SettingOutlined />
              <span>{t('dimensionalityReduction.paramSetting')}</span>
            </div>
            <div
              className="action-buttons-top"
              style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}
            >
              <Button
                type="primary"
                icon={<RocketOutlined />}
                onClick={handleRun}
                loading={loading}
                style={{ borderRadius: 6 }}
              >
                {loading
                  ? t('dimensionalityReduction.running')
                  : t('dimensionalityReduction.runAlgorithm')}
              </Button>
              <Tooltip title={t('dimensionalityReduction.load_template_tip')}>
                <Button
                  type="default"
                  icon={<FolderOpenOutlined />}
                  onClick={() => setTemplateDrawerOpen(true)}
                  style={{ borderRadius: 6 }}
                >
                  {t('dimensionalityReduction.load_template')}
                </Button>
              </Tooltip>
              <Tooltip title={t('dimensionalityReduction.save_template_tip')}>
                <Button
                  type="default"
                  icon={<SaveOutlined />}
                  onClick={handleSaveAsTemplate}
                  loading={savingTemplate}
                  style={{ borderRadius: 6 }}
                >
                  {t('dimensionalityReduction.save_template')}
                </Button>
              </Tooltip>
              <Button
                type="default"
                onClick={handleReset}
                style={{ borderRadius: 6 }}
              >
                {t('dimensionalityReduction.reset')}
              </Button>
            </div>
          </div>
          <ParamsForm params={params} onChange={handleParamsChange} />

          {/* 含噪参数配置 */}
          <div
            style={{
              marginTop: '20px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <img
              alt={t('dimensionalityReduction.bruitConfig')}
              src={noiseParamIcon}
              style={{ width: '16px', height: '16px' }}
            />
            <Text strong style={{ fontSize: 14 }}>
              {t('dimensionalityReduction.bruitConfig')}
            </Text>
            <Switch
              checked={bruit === 1}
              onChange={(checked) => setBruit(checked ? 1 : 0)}
              checkedChildren={t('dimensionalityReduction.bruit')}
              unCheckedChildren={t('dimensionalityReduction.noBruit')}
            />
          </div>


        </Card>

        {/* 右侧结果展示 */}
        <div className="result-panel">
          {/* 运行步骤 */}
          {loading && (
            <Card className="steps-card" bordered={false}>
              <div className="card-title">
                <ExperimentOutlined />
                <span>{t('dimensionalityReduction.executionProgress')}</span>
              </div>
              <div className="steps-content">
                <Progress
                  type="circle"
                  percent={progress}
                  width={80}
                  format={(percent) => `${percent}%`}
                />
                <div className="progress-text">
                  <p>
                    {currentStep === 0 &&
                      t('dimensionalityReduction.preparing_params')}
                    {currentStep === 1 &&
                      t('dimensionalityReduction.submitting_algorithm')}
                    {currentStep === 2 &&
                      t('dimensionalityReduction.executing')}
                  </p>
                  <span>已连接ArcticDB，运行中</span>
                </div>
              </div>
            </Card>
          )}

          {/* 结果显示 */}
          <ResultDisplay
            results={results}
            params={params}
            loading={loading}
            executionTime={executionTime}
            citcuitDatas={citcuitData}
          />
        </div>
      </div>

      {/* 模板抽屉 */}
      <TemplateDrawer
        open={templateDrawerOpen}
        onClose={() => setTemplateDrawerOpen(false)}
        onApplyTemplate={handleApplyTemplate}
        templateType={31}
      />
    </div>
  )
}
