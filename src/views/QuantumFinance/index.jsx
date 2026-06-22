import { useState, useRef, useEffect } from 'react'
import {
  Card,
  Row,
  Col,
  Button,
  message,
  Progress,
  Alert,
  Typography,
  Space,
  Tooltip,
  Divider,
  Drawer,
  Form,
  InputNumber,
  Image,
  Switch,
} from 'antd'
import {
  SettingOutlined,
  BarChartOutlined,
  SaveOutlined,
  FileTextOutlined,
  RocketOutlined,
  InfoCircleOutlined,
  ExperimentOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import BasicParamsForm from './BasicParamsForm'
import AlgorithmSelection from './AlgorithmSelection'
import ResultDisplay from './ResultDisplay'
import ParamTemplate from './ParamTemplate'
import { callPython, isPythonFinished, getPythonResult } from '@/api/quantum'
import { convertQasmToCircuitData } from '@/utils/quantumCircuit'
import optionPricingBg from '@/assets/application/option-pricing.jpg'
import './index.less'

const { Title, Paragraph, Text } = Typography

export default function QuantumFinance() {
  const { t } = useTranslation()
  const [messageApi, messageContextHolder] = message.useMessage()
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState(null)
  const [executionTime, setExecutionTime] = useState(null)
  const [circuitData, setCircuitData] = useState(null) // 量子电路图数据
  const calcingIdRef = useRef(null) // 当前正在计算的requestId
  const pollingTimerRef = useRef(null) // 轮询定时器
  const templateRef = useRef(null) // 模板组件引用
  const cmcTemplateRef = useRef(null) // CMC 模板组件引用
  const qmcTemplateRef = useRef(null) // QMC 模板组件引用

  // 模板相关状态
  const [showDetailConfig, setShowDetailConfig] = useState(false) // 是否显示详细配置
  const [savingTemplate, setSavingTemplate] = useState(false) // 保存模板中
  const [templateDrawerVisible, setTemplateDrawerVisible] = useState(false) // 模板抽屉显示
  const [cmcDrawerVisible, setCmcDrawerVisible] = useState(false) // CMC 模板抽屉显示
  const [qmcDrawerVisible, setQmcDrawerVisible] = useState(false) // QMC 模板抽屉显示
  const [currentStep, setCurrentStep] = useState(0) // 当前步骤

  // 基础参数
  const [basicParams, setBasicParams] = useState({
    stockPrice: 192.52,
    strikePrice: 198.4,
    expiration: 90,
    riskFreeRate: 0.044,
    volatility: 0.199,
    optionType: 'call',
  })

  // 算法选择
  const [selectedAlgorithms, setSelectedAlgorithms] = useState([
    'BSM',
    'QMC',
    'CMC',
  ])

  // 含噪参数
  const [bruit, setBruit] = useState(1) // 1: 含噪, 0: 不含噪

  // 经典蒙特卡洛参数
  const [cmcParams, setCmcParams] = useState({
    simulationCount: 10000,
  })

  // 量子蒙特卡洛参数
  const [qmcParams, setQmcParams] = useState({
    qubitsNumber: 3,
    boundParameter: 3,
    cApprox: 0.03,
    epsilon: 0.003,
    alpha: 0.05,
    shots: 100,
  })

  // 重置所有参数
  const handleResetParams = (templateData = null) => {
    if (templateData) {
      // 应用模板数据
      setBasicParams({
        stockPrice: templateData.stockPrice || 100,
        strikePrice: templateData.strikePrice || 100,
        expiration: templateData.expiration || 1,
        riskFreeRate: templateData.riskFreeRate || 0.05,
        volatility: templateData.volatility || 0.2,
        optionType: templateData.optionType || 'call',
      })
      setSelectedAlgorithms(templateData.selectedAlgorithms || ['BSM', 'QMC'])
      setBruit(templateData.bruit !== undefined ? templateData.bruit : 1)
      setCmcParams({
        simulationCount: templateData.simulationCount || 10000,
      })
      setQmcParams({
        qubitsNumber: templateData.qubitsNumber || 2,
        boundParameter: templateData.boundParameter || 2,
        cApprox: templateData.cApprox || 0.01,
        epsilon: templateData.epsilon || 0.0001,
        alpha: templateData.alpha || 0.01,
        shots: templateData.shots || 1,
      })
    } else {
      // 清空所有参数
      setBasicParams({
        stockPrice: null,
        strikePrice: null,
        expiration: null,
        riskFreeRate: null,
        volatility: null,
        optionType: 'call',
      })
      setSelectedAlgorithms([])
      setBruit(1)
      setCmcParams({
        simulationCount: null,
      })
      setQmcParams({
        qubitsNumber: null,
        boundParameter: null,
        cApprox: null,
        epsilon: null,
        alpha: null,
        shots: null,
      })
      messageApi.open({
        type: 'success',
        content: t('optionPricing.resetParams'),
      })
    }
    setResults(null)
    setExecutionTime(null)
  }

  // 保存当前配置为模板
  const handleSaveTemplate = () => {
    const currentConfig = {
      ...basicParams,
      ...cmcParams,
      ...qmcParams,
      selectedAlgorithms,
      bruit,
    }

    if (templateRef.current) {
      templateRef.current.saveTemplate(currentConfig)
    }
  }

  // 应用模板
  const handleApplyTemplate = (templateData) => {
    handleResetParams(templateData)
    messageApi.open({
      type: 'success',
      content: t('optionPricing.templateApplied'),
    })
  }

  // 保存 CMC 模板
  const handleSaveCmcTemplate = () => {
    if (cmcTemplateRef.current) {
      cmcTemplateRef.current.saveTemplate(cmcParams)
    }
  }

  // 应用 CMC 模板
  const handleApplyCmcTemplate = (templateData) => {
    setCmcParams(templateData)
    setCmcDrawerVisible(false)
    messageApi.open({
      type: 'success',
      content: t('optionPricing.templateApplied'),
    })
  }

  // 保存 QMC 模板
  const handleSaveQmcTemplate = () => {
    console.log('保存QMC模板', qmcParams)
    console.log('qmcTemplateRef.current:', qmcTemplateRef.current)
    console.log('qmcDrawerVisible:', qmcDrawerVisible)
    if (qmcTemplateRef.current) {
      console.log('调用 qmcTemplateRef.current.saveTemplate')
      qmcTemplateRef.current.saveTemplate(qmcParams)
    } else {
      console.error('qmcTemplateRef.current 为 null，无法保存')
    }
  }

  // 应用 QMC 模板
  const handleApplyQmcTemplate = (templateData) => {
    setQmcParams(templateData)
    setQmcDrawerVisible(false)
    messageApi.open({
      type: 'success',
      content: t('optionPricing.templateApplied'),
    })
  }

  // 获取算法名称的显示文本
  const getAlgorithmLabel = (alg) => {
    const labelMap = {
      BSM: t('optionPricing.algorithmBSM'),
      CMC: t('optionPricing.algorithmCMC'),
      QMC: t('optionPricing.algorithmQMC'),
    }
    return labelMap[alg] || alg
  }

  // 清理轮询定时器
  useEffect(() => {
    return () => {
      if (pollingTimerRef.current) {
        clearTimeout(pollingTimerRef.current)
      }
      calcingIdRef.current = null
    }
  }, [])

  // 轮询检查任务状态
  const loopRun = async (requestId) => {
    if (!calcingIdRef.current || calcingIdRef.current !== requestId) {
      console.log('轮询被取消，requestId不匹配')
      return
    }

    try {
      console.log('轮询状态，requestId:', requestId)
      const status = await isPythonFinished({ requestId })
      console.log('任务状态:', status)

      if (status === 1) {
        // 执行中
        setProgress((prev) => Math.min(prev + 10, 70)) // 逐步增加进度
        pollingTimerRef.current = setTimeout(() => {
          loopRun(requestId)
        }, 2000)
      } else if (status === 2) {
        // 执行成功
        setProgress(80)
        await getResult(requestId)
      } else {
        // 执行失败或其他状态
        console.error('任务失败，状态码:', status)
        throw new Error('计算失败，请检查参数配置')
      }
    } catch (error) {
      console.error('轮询过程出错:', error)
      messageApi.open({
        type: 'error',
        content: t('common.failed') + ': ' + (error.message || '未知错误'),
      })
      setLoading(false)
      setProgress(0)
      setResults(null)
      calcingIdRef.current = null
    }
  }

  // 获取计算结果
  const getResult = async (requestId) => {
    if (!calcingIdRef.current || calcingIdRef.current !== requestId) {
      return
    }

    try {
      const result = await getPythonResult({ requestId })
      // console.log('原始返回结果:', result)

      // 解析返回的结果数据
      let parsedData = result

      // 如果result是字符串，尝试解析为JSON
      if (typeof result === 'string') {
        try {
          parsedData = JSON.parse(result)
          console.log(parsedData, 'parsedData')
        } catch (e) {
          console.error('解析结果失败:', e)
        }
      }

      console.log('解析后的数据:', parsedData)

      // 处理量子电路图数据
      if (Array.isArray(parsedData) && parsedData.length > 0) {
        const firstItem = parsedData[0]
        if (firstItem.qasm) {
          try {
            console.log('开始解析QASM代码...')
            const circuitResult = await convertQasmToCircuitData(firstItem.qasm)
            if (circuitResult.success) {
              console.log('QASM解析成功:', circuitResult)
              setCircuitData({
                circuitGates: circuitResult.circuitGates,
                numQubits: circuitResult.numQubits,
                numColumns: circuitResult.numColumns,
                circuitDepth: firstItem.circuitDepth,
                gateCount: firstItem.gateCount,
                noiseEnabled: firstItem.noiseEnabled,
                shots: firstItem.shots,
              })
            }
          } catch (error) {
            console.error('QASM解析失败:', error)
            setCircuitData(null)
          }
        }
      }

      // 转换后端返回的数据格式
      let pricingResults = []
      let callResults = []
      let putResults = []

      // 检查是否是新格式 [{data: [...], desc: "看涨/看跌"}]
      if (
        Array.isArray(parsedData) &&
        parsedData.length > 0 &&
        parsedData[0].data
      ) {
        // 提取看涨期权数据
        const callOptionData = parsedData.find((item) => item.desc === '看涨')
        if (callOptionData && callOptionData.data) {
          callResults = callOptionData.data.map((item) => ({
            method: item.typeDesc || item.type,
            price: item.value,
            execution_time: item.executionTime || 0,
            accuracy: item.accuracy || '-',
            optionType: 'call',
          }))
        }

        // 提取看跌期权数据
        const putOptionData = parsedData.find((item) => item.desc === '看跌')
        if (putOptionData && putOptionData.data) {
          putResults = putOptionData.data.map((item) => ({
            method: item.typeDesc || item.type,
            price: item.value,
            execution_time: item.executionTime || 0,
            accuracy: item.accuracy || '-',
            optionType: 'put',
          }))
        }

        // 合并所有结果
        pricingResults = [...callResults, ...putResults]
      } else {
        // 兼容旧格式
        pricingResults =
          parsedData.pricingResults || parsedData.pricing_results || []
      }

      // 格式化结果数据以匹配ResultDisplay组件的预期格式
      const formattedResult = {
        pricingResults: pricingResults,
        callResults: callResults,
        putResults: putResults,
        quantumAdvantage:
          parsedData.quantumAdvantage || parsedData.quantum_advantage || null,
        executionTime:
          parsedData.executionTime || parsedData.execution_time || null,
      }

      console.log('格式化后的结果:', formattedResult)

      setResults(formattedResult)
      if (formattedResult.executionTime) {
        setExecutionTime(formattedResult.executionTime)
      }
      setProgress(100)
      setLoading(false)
      setCurrentStep(3) // 跳转到结果步骤
      messageApi.open({
        type: 'success',
        content: t('common.success'),
      })
      calcingIdRef.current = null
    } catch (error) {
      console.error('获取结果失败:', error)
      messageApi.open({
        type: 'error',
        content: t('common.failed') + ': ' + (error.message || '未知错误'),
      })
      setLoading(false)
      setResults(null)
      calcingIdRef.current = null
    }
  }

  // 运行算法
  const handleRunAlgorithm = async () => {
    if (selectedAlgorithms.length === 0) {
      messageApi.open({
        type: 'warning',
        content: t('optionPricing.selectAlgorithmWarning'),
      })
      return
    }

    setLoading(true)
    setProgress(0)
    setResults(null)
    setCircuitData(null) // 清空电路图数据
    setCurrentStep(2) // 跳转到运行步骤

    // 清理之前的轮询
    if (pollingTimerRef.current) {
      clearTimeout(pollingTimerRef.current)
    }

    try {
      // 构建参数数据，参考原项目的格式
      const algorithmMap = {
        BSM: '4',
        CMC: '2',
        QMC: '3',
      }

      const paramData = {
        // 基础参数
        stockPrice: basicParams.stockPrice,
        strikePrice: basicParams.strikePrice,
        expiration: basicParams.expiration,
        riskFreeRate: basicParams.riskFreeRate,
        volatility: basicParams.volatility,
        // 算法类型：1是基础，后面跟选择的算法
        type: [1, ...selectedAlgorithms.map((alg) => algorithmMap[alg])].join(
          ','
        ),
        bruit, // 含噪参数：1-含噪, 0-不含噪
      }

      // 如果选择了CMC，添加CMC参数
      if (selectedAlgorithms.includes('CMC')) {
        paramData.simulationCount = cmcParams.simulationCount
      }

      // 如果选择了QMC，添加QMC参数
      if (selectedAlgorithms.includes('QMC')) {
        paramData.qubitsNumber = qmcParams.qubitsNumber
        paramData.boundParameter = qmcParams.boundParameter
        paramData.cApprox = qmcParams.cApprox
        paramData.epsilon = qmcParams.epsilon
        paramData.alpha = qmcParams.alpha
        paramData.shots = qmcParams.shots
      }

      setProgress(20)

      // 调用后端API
      const requestId = await callPython({
        param: JSON.stringify(paramData),
      })

      console.log('收到 requestId:', requestId)
      calcingIdRef.current = requestId
      setProgress(40)

      // 开始轮询
      loopRun(requestId)
    } catch (error) {
      messageApi.open({
        type: 'error',
        content: t('common.failed') + ': ' + (error.message || '未知错误'),
      })
      console.error('Algorithm execution error:', error)
      setLoading(false)
      setResults(null)
    }
  }

  return (
    <div className="quantum-finance-page">
      {messageContextHolder}
      {/* 页面标题和算法介绍 */}
      <Card className="page-header-card">
        <div className="header-section">
          <div className="header-title">
            <RocketOutlined className="title-icon" />
            <div className="header-text">
              <Title level={2} style={{ margin: 0 }}>
                {t('optionPricing.title')}
              </Title>
              <Paragraph
                style={{
                  margin: '8px 0 0 0',
                  color: '#8c8c8c',
                  fontSize: '15px',
                }}
              >
                {t('optionPricing.subtitle')}
              </Paragraph>
            </div>
          </div>
          <div className="header-image">
            <Image
              src={optionPricingBg}
              alt="Option Pricing"
              preview={{
                mask: <div style={{ fontSize: '14px' }}>点击预览</div>,
              }}
            />
          </div>
        </div>

        <Divider style={{ margin: '16px 0 14px 0' }} />

        <div className="algorithm-description">
          <Paragraph
            style={{
              fontSize: '14px',
              lineHeight: '1.7',
              color: '#595959',
              marginBottom: '12px',
            }}
          >
            {t('optionPricing.algorithmDescription')}
          </Paragraph>

          <div className="example-section">
            <Title level={5} style={{ marginBottom: '10px', color: '#2c3e50' }}>
              {t('optionPricing.exampleTitle')}
            </Title>
            <div className="example-list">
              <div className="example-item">
                <Text
                  strong
                  className="bullet"
                  style={{ color: '#1890ff', fontSize: '14px' }}
                >
                  ·
                </Text>
                <Text
                  className="content"
                  style={{ fontSize: '13px', lineHeight: '1.6' }}
                >
                  {t('optionPricing.exampleInput')}
                </Text>
              </div>
              <div className="example-item">
                <Text
                  strong
                  className="bullet"
                  style={{ color: '#1890ff', fontSize: '14px' }}
                >
                  ·
                </Text>
                <Text
                  className="content"
                  style={{ fontSize: '13px', lineHeight: '1.6' }}
                >
                  {t('optionPricing.exampleProcess')}
                </Text>
              </div>
              <div className="example-item">
                <Text
                  strong
                  className="bullet"
                  style={{ color: '#1890ff', fontSize: '14px' }}
                >
                  ·
                </Text>
                <Text
                  className="content"
                  style={{ fontSize: '13px', lineHeight: '1.6' }}
                >
                  {t('optionPricing.exampleOutput')}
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
              <span>{t('optionPricing.paramSetting')}</span>
            </div>
            <div
              className="action-buttons-top"
              style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}
            >
              <Button
                type="primary"
                icon={<RocketOutlined />}
                onClick={handleRunAlgorithm}
                loading={loading}
                disabled={selectedAlgorithms.length === 0}
                style={{ borderRadius: 6 }}
              >
                {loading
                  ? t('optionPricing.running')
                  : t('optionPricing.runAlgorithm')}
              </Button>
              <Button
                type="default"
                icon={<FileTextOutlined />}
                onClick={() => setTemplateDrawerVisible(true)}
                style={{ borderRadius: 6 }}
              >
                {t('optionPricing.loadTemplate')}
              </Button>
              <Button
                type="default"
                icon={<SaveOutlined />}
                onClick={handleSaveTemplate}
                loading={savingTemplate}
                style={{ borderRadius: 6 }}
              >
                {t('optionPricing.save')}
              </Button>
              <Button
                type="default"
                onClick={() => handleResetParams()}
                style={{ borderRadius: 6 }}
              >
                {t('common.reset')}
              </Button>
            </div>
          </div>

          {/* 基础参数 */}
          <div style={{ marginBottom: 16 }}>
            <Text
              strong
              style={{ fontSize: 13, display: 'block', marginBottom: 8 }}
            >
              {t('optionPricing.basicParams')}
            </Text>
            <BasicParamsForm params={basicParams} onChange={setBasicParams} />
          </div>

          {/* 算法选择 */}
          <div style={{ marginBottom: 16 }}>
            <Text
              strong
              style={{ fontSize: 13, display: 'block', marginBottom: 8 }}
            >
              {t('optionPricing.algorithmSelection')}
            </Text>
            <AlgorithmSelection
              selectedAlgorithms={selectedAlgorithms}
              onAlgorithmChange={setSelectedAlgorithms}
            />
          </div>

          {/* CMC 参数 */}
          {selectedAlgorithms.includes('CMC') && (
            <div style={{ marginBottom: 16 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <Text strong style={{ fontSize: 13 }}>
                  {t('optionPricing.algorithmCMC')}
                </Text>
                <Space size="small">
                  <Tooltip title={t('optionPricing.saveTemplate')}>
                    <Button
                      icon={<SaveOutlined />}
                      size="small"
                      onClick={handleSaveCmcTemplate}
                    >
                      {t('optionPricing.save')}
                    </Button>
                  </Tooltip>
                  <Button
                    icon={<FileTextOutlined />}
                    size="small"
                    onClick={() => setCmcDrawerVisible(true)}
                  >
                    {t('optionPricing.template')}
                  </Button>
                </Space>
              </div>
              <Form layout="vertical" className="params-form">
                <Form.Item label={t('optionPricing.simulationCount')}>
                  <InputNumber
                    value={cmcParams.simulationCount}
                    onChange={(value) =>
                      setCmcParams({
                        ...cmcParams,
                        simulationCount: value,
                      })
                    }
                    min={1000}
                    max={1000000}
                    step={1000}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Form>
            </div>
          )}

          {/* QMC 参数 */}
          {selectedAlgorithms.includes('QMC') && (
            <div style={{ marginBottom: 16 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <Text strong style={{ fontSize: 13 }}>
                  {t('optionPricing.quantumParams')}
                </Text>
                <Space size="small">
                  <Tooltip title={t('optionPricing.saveTemplate')}>
                    <Button
                      icon={<SaveOutlined />}
                      size="small"
                      onClick={handleSaveQmcTemplate}
                    >
                      {t('optionPricing.save')}
                    </Button>
                  </Tooltip>
                  <Button
                    icon={<FileTextOutlined />}
                    size="small"
                    onClick={() => setQmcDrawerVisible(true)}
                  >
                    {t('optionPricing.template')}
                  </Button>
                </Space>
              </div>
              <Form layout="vertical" className="params-form">
                <Row gutter={12}>
                  <Col span={12}>
                    <Form.Item label={t('optionPricing.qubitsNumber')}>
                      <InputNumber
                        value={qmcParams.qubitsNumber}
                        onChange={(value) =>
                          setQmcParams({
                            ...qmcParams,
                            qubitsNumber: value,
                          })
                        }
                        min={1}
                        max={20}
                        step={1}
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label={t('optionPricing.boundParameter')}>
                      <InputNumber
                        value={qmcParams.boundParameter}
                        onChange={(value) =>
                          setQmcParams({
                            ...qmcParams,
                            boundParameter: value,
                          })
                        }
                        min={1}
                        max={10}
                        step={0.1}
                        precision={2}
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={12}>
                  <Col span={12}>
                    <Form.Item label={t('optionPricing.cApprox')}>
                      <InputNumber
                        value={qmcParams.cApprox}
                        onChange={(value) =>
                          setQmcParams({ ...qmcParams, cApprox: value })
                        }
                        min={0.001}
                        max={0.5}
                        step={0.01}
                        precision={3}
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label={t('optionPricing.epsilon')}>
                      <InputNumber
                        value={qmcParams.epsilon}
                        onChange={(value) =>
                          setQmcParams({ ...qmcParams, epsilon: value })
                        }
                        min={0.0001}
                        max={0.1}
                        step={0.0001}
                        precision={4}
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={12}>
                  <Col span={12}>
                    <Form.Item label={t('optionPricing.alpha')}>
                      <InputNumber
                        value={qmcParams.alpha}
                        onChange={(value) =>
                          setQmcParams({ ...qmcParams, alpha: value })
                        }
                        min={0.001}
                        max={0.5}
                        step={0.01}
                        precision={3}
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label={t('optionPricing.shots')}>
                      <InputNumber
                        value={qmcParams.shots}
                        onChange={(value) =>
                          setQmcParams({ ...qmcParams, shots: value })
                        }
                        min={1}
                        max={100000}
                        step={1}
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
            </div>
          )}

          {/* 含噪参数配置 */}
          <div
            style={{
              marginTop: 16,
              marginBottom: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <img
              alt={t('optionPricing.bruitConfig')}
              src={
                new URL('@/assets/icon/noise-params.svg', import.meta.url).href
              }
              style={{ width: 14, height: 14 }}
            />
            <Text strong style={{ fontSize: 13 }}>
              {t('optionPricing.bruitConfig')}
            </Text>
            <Switch
              checked={bruit === 1}
              onChange={(checked) => setBruit(checked ? 1 : 0)}
              checkedChildren={t('optionPricing.bruit')}
              unCheckedChildren={t('optionPricing.noBruit')}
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
                <span>{t('optionPricing.executionProgress')}</span>
              </div>
              <div className="steps-content">
                <Progress
                  type="circle"
                  percent={progress}
                  width={80}
                  format={(percent) => `${percent}%`}
                />
                <div className="progress-text">
                  <p>{t('optionPricing.running')}</p>
                  <span>已连接ArcticDB，运行中</span>
                </div>
              </div>
            </Card>
          )}

          {/* 结果显示 */}
          <Card
            className="result-card"
            bordered={false}
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <BarChartOutlined />
                <span>{t('optionPricing.results')}</span>
              </div>
            }
            extra={
              executionTime && (
                <span className="execution-time">
                  {t('optionPricing.executionTime')}: {executionTime}ms
                </span>
              )
            }
          >
            {/* {!loading && !results && (
              <div className="no-results">
                <Alert
                  message={t('optionPricing.noResults')}
                  type="info"
                  showIcon
                />
              </div>
            )}

            {!loading && results && (
              <ResultDisplay
                results={results}
                optionType={basicParams.optionType}
              />
            )} */}
            <ResultDisplay
              results={results}
              optionType={basicParams.optionType}
              circuitData={circuitData}
            />
          </Card>
        </div>
      </div>

      {/* 模板管理抽屉 */}
      <Drawer
        title={
          <Space>
            <FileTextOutlined />
            <span>{t('optionPricing.templateManagement')}</span>
          </Space>
        }
        placement="right"
        width={720}
        onClose={() => setTemplateDrawerVisible(false)}
        open={templateDrawerVisible}
      >
        <ParamTemplate
          ref={templateRef}
          type={1}
          columns={[
            {
              title: t('optionPricing.stockPrice'),
              key: 'stockPrice',
            },
            {
              title: t('optionPricing.strikePrice'),
              key: 'strikePrice',
            },
            {
              title: t('optionPricing.volatility'),
              key: 'volatility',
              dealMethod: (val) => (val * 100).toFixed(1) + '%',
            },
            // {
            //   title: t('optionPricing.algorithms'),
            //   key: 'selectedAlgorithms',
            //   dealMethod: (val) =>
            //     (val || []).map(getAlgorithmLabel).join(', '),
            // },
          ]}
          onApply={(data) => {
            handleApplyTemplate(data)
            setTemplateDrawerVisible(false)
          }}
          onSaving={setSavingTemplate}
        />
      </Drawer>

      {/* CMC 模板管理抽屉 */}
      <Drawer
        title={
          <Space>
            <FileTextOutlined />
            <span>
              {t('optionPricing.algorithmCMC')} -{' '}
              {t('optionPricing.templateManagement')}
            </span>
          </Space>
        }
        placement="right"
        width={720}
        onClose={() => setCmcDrawerVisible(false)}
        open={cmcDrawerVisible}
        forceRender
      >
        <ParamTemplate
          ref={cmcTemplateRef}
          type={2}
          columns={[
            {
              title: t('optionPricing.simulationCount'),
              key: 'simulationCount',
            },
          ]}
          onApply={handleApplyCmcTemplate}
          onSaving={setSavingTemplate}
        />
      </Drawer>

      {/* QMC 模板管理抽屉 */}
      <Drawer
        title={
          <Space>
            <FileTextOutlined />
            <span>
              {t('optionPricing.quantumParams')} -{' '}
              {t('optionPricing.templateManagement')}
            </span>
          </Space>
        }
        placement="right"
        width={720}
        onClose={() => setQmcDrawerVisible(false)}
        open={qmcDrawerVisible}
        forceRender
      >
        <ParamTemplate
          ref={qmcTemplateRef}
          type={3}
          columns={[
            {
              title: t('optionPricing.qubitsNumber'),
              key: 'qubitsNumber',
            },
            {
              title: t('optionPricing.boundParameter'),
              key: 'boundParameter',
            },
            {
              title: t('optionPricing.cApprox'),
              key: 'cApprox',
            },
            {
              title: t('optionPricing.epsilon'),
              key: 'epsilon',
            },
            {
              title: t('optionPricing.alpha'),
              key: 'alpha',
            },
            {
              title: t('optionPricing.shots'),
              key: 'shots',
            },
          ]}
          onApply={handleApplyQmcTemplate}
          onSaving={setSavingTemplate}
        />
      </Drawer>
    </div>
  )
}
