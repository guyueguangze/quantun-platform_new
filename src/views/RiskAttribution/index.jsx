import { useState, useRef, useEffect } from 'react'
import {
  Card,
  Button,
  message,
  Progress,
  Alert,
  Typography,
  Divider,
  Image,
} from 'antd'
import {
  RocketOutlined,
  SettingOutlined,
  ThunderboltOutlined,
  BarChartOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { DataSourceNotice } from '@/components'
import DataPrepare from './DataPrepare'
import AdvancedSettings from './AdvancedSettings'
import ParamSetting from './ParamSetting'
import ResultDisplay from './ResultDisplay'
import { callPython, isPythonFinished, getPythonResult } from '@/api/quantum'
import portfolioOptimizationBg from '@/assets/application/portfolio-optimization.jpg'
import './index.less'

const { Title, Paragraph, Text } = Typography

export default function RiskAttribution() {
  const { t } = useTranslation()
  const [messageApi, messageContextHolder] = message.useMessage()
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState(null)
  const calcingIdRef = useRef(null) // 当前正在计算的requestId
  const pollingTimerRef = useRef(null) // 轮询定时器

  // 数据准备 - 证券列表
  const [selectedSecurities, setSelectedSecurities] = useState([])

  // 高级设置 - 结果提取方案
  const [resultExtractionScheme, setResultExtractionScheme] = useState('I-QAE')

  // 参数配置
  const [params, setParams] = useState({
    integrationIntervalQubits: 4,
    epsilon: 0.01,
    alpha: 0.05,
    delta: 0.01,
    maxiter: 100,
    evaluation: 100,
  })

  // UI状态
  const [currentStep, setCurrentStep] = useState(0) // 当前步骤

  // 重置所有参数
  const handleResetParams = () => {
    // 清空所有参数
    setSelectedSecurities([])
    setResultExtractionScheme('I-QAE')
    setParams({
      integrationIntervalQubits: 4,
      epsilon: 0.01,
      alpha: 0.05,
      delta: 0.01,
      maxiter: 100,
      evaluation: 100,
    })
    setResults(null)
    messageApi.open({
      type: 'success',
      content: t('optionPricing.resetParams'),
    })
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
      return
    }

    try {
      console.log('轮询状态，requestId:', requestId)
      const status = await isPythonFinished({ requestId })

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
        // 执行失败
        throw new Error('计算失败')
      }
    } catch (error) {
      console.error('轮询过程出错:', error)
      messageApi.open({
        type: 'error',
        content: t('common.failed'),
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
      setResults({ data: JSON.parse(result), requestId })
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
        content: t('common.failed'),
      })
      setLoading(false)
      setResults(null)
      calcingIdRef.current = null
    }
  }

  // 运行风险归因算法
  const handleRunRiskAttribution = async () => {
    if (selectedSecurities.length === 0) {
      messageApi.open({
        type: 'warning',
        content: t('portfolioOptimization.selectAtLeastOne'),
      })
      return
    }

    setLoading(true)
    setProgress(0)
    setResults(null)
    setCurrentStep(2) // 跳转到运行步骤

    // 清理之前的轮询
    if (pollingTimerRef.current) {
      clearTimeout(pollingTimerRef.current)
    }

    try {
      // 构建参数数据
      // 根据 resultExtractionScheme 筛选必要的参数
      const activeParams = {
        integrationIntervalQubits: params.integrationIntervalQubits,
      }

      if (resultExtractionScheme === 'F-QAE') {
        activeParams.delta = params.delta
        activeParams.maxiter = params.maxiter
      } else if (resultExtractionScheme === 'I-QAE') {
        activeParams.epsilon = params.epsilon
        activeParams.alpha = params.alpha
      } else if (resultExtractionScheme === 'ML-QAE') {
        activeParams.evaluation = params.evaluation
      }

      const paramData = {
        type: '13', // 假设风险归因类型为 13
        resultExtractionScheme: resultExtractionScheme,
        vcScode: selectedSecurities.map((item) => item.scode).join(','),
        ...activeParams,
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
      console.error('Risk Attribution execution error:', error)
      setLoading(false)
      setResults(null)
    }
  }

  return (
    <div className="portfolio-optimization-page">
      {messageContextHolder}
      {/* 页面标题和算法介绍 */}
      <Card className="page-header-card">
        <div className="header-section">
          <div className="header-title">
            <RocketOutlined className="title-icon" />
            <div className="header-text">
              <Title level={2} style={{ margin: 0 }}>
                {t('riskAttribution.title') || '风险归因'}
              </Title>
              <Paragraph
                style={{
                  margin: '8px 0 0 0',
                  color: '#8c8c8c',
                  fontSize: '15px',
                }}
              >
                {t('riskAttribution.subtitle') || '基于量子计算的风险归因分析'}
              </Paragraph>
            </div>
          </div>
          <div className="header-image">
            <Image
              src={portfolioOptimizationBg}
              alt="Risk Attribution"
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
            {t('riskAttribution.algorithmDescription') ||
              '此算法用于...（风险归因算法描述）'}
          </Paragraph>

          <div className="example-section">
            <Title level={5} style={{ marginBottom: '10px', color: '#2c3e50' }}>
              {t('portfolioOptimization.exampleTitle')}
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
                  {t('portfolioOptimization.exampleInput')}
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
                  {t('portfolioOptimization.exampleProcess')}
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
                  {t('portfolioOptimization.exampleOutput')}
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
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <SettingOutlined />
              <span>{t('portfolioOptimization.paramConfig')}</span>
            </div>
            <div
              className="action-buttons-top"
              style={{ display: 'flex', gap: 4, alignItems: 'center' }}
            >
              <Button
                type="text"
                onClick={() => handleResetParams()}
              >
                {t('common.reset')}
              </Button>
              <Divider type="vertical" style={{ margin: '0 8px' }} />
              <Button
                type="primary"
                icon={<RocketOutlined />}
                onClick={handleRunRiskAttribution}
                loading={loading}
                disabled={selectedSecurities.length === 0}
                style={{ borderRadius: 6, marginLeft: 4 }}
              >
                {loading
                  ? t('optionPricing.running')
                  : t('riskAttribution.run') || '运行风险归因'}
              </Button>
            </div>
          </div>

          {/* 数据准备与选择 */}
          <div style={{ marginBottom: 12 }}>
            <Text
              strong
              style={{ fontSize: 13, display: 'block', marginBottom: 6 }}
            >
              {t('portfolioOptimization.dataPrepare')}
            </Text>
            <DataSourceNotice />
            <DataPrepare
              selectedSecurities={selectedSecurities}
              onSecuritiesChange={setSelectedSecurities}
            />
          </div>

          {/* 高级设置 */}
          <div style={{ marginBottom: 12 }}>
            <Text
              strong
              style={{ fontSize: 13, display: 'block', marginBottom: 6 }}
            >
              {t('riskAttribution.advancedSettings') || '高级设置'}
            </Text>
            <AdvancedSettings
              resultExtractionScheme={resultExtractionScheme}
              onResultExtractionSchemeChange={setResultExtractionScheme}
            />
          </div>

          {/* 参数设置 */}
          <div style={{ marginBottom: 12 }}>
            <ParamSetting
              params={params}
              onParamsChange={setParams}
              resultExtractionScheme={resultExtractionScheme}
            />
          </div>


        </Card>

        {/* 右侧结果展示 */}
        <div className="result-panel">
          {/* 运行进度 */}
          {loading && (
            <Card className="steps-card" bordered={false}>
              <div className="card-title">
                <ThunderboltOutlined />
                <span>{t('portfolioOptimization.executionProgress')}</span>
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
                <span>{t('portfolioOptimization.results')}</span>
              </div>
            }
          >
            {!loading && !results && (
              <div className="no-results">
                <Alert
                  message={t('portfolioOptimization.noResults')}
                  type="info"
                  showIcon
                />
              </div>
            )}

            {!loading && results && (
              <ResultDisplay results={results} loading={loading} />
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
