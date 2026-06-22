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
  Tag,
  Space,
  Collapse,
  Tooltip,
  Image,
  Form,
  Divider,
  Input,
  Modal,
  Switch,
} from 'antd'
import {
  DownOutlined,
  UpOutlined,
  SettingOutlined,
  ThunderboltOutlined,
  BarChartOutlined,
  SaveOutlined,
  FileTextOutlined,
  RocketOutlined,
  InfoCircleOutlined,
  ExperimentOutlined,
  FolderOpenOutlined,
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
import volumeReversalBg from '@/assets/application/volume-reversal.jpg'
import noiseParamIcon from '@/assets/icon/noise-params.svg'
import './index.less'

const { Title, Paragraph, Text } = Typography

export default function VolumeReversal() {
  const { t } = useTranslation()
  const [messageApi, messageContextHolder] = message.useMessage()
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState(null)
  const [executionTime, setExecutionTime] = useState(null)
  const [templateDrawerOpen, setTemplateDrawerOpen] = useState(false)
  const [savingTemplate, setSavingTemplate] = useState(false)
  const calcingIdRef = useRef(null) // 当前正在计算的requestId
  const pollingTimerRef = useRef(null) // 轮询定时器

  // 基础参数
  const [params, setParams] = useState({
    arrayData: [12, 34, 43, -25, 33, -9, -43, -12],
    tradingVolume: 2,
    riskMeasurementValue: 0,
  })

  const [currentStep, setCurrentStep] = useState(0) // 当前步骤
  const [bruit, setBruit] = useState(1) // 含噪参数，1为含噪，0为不含噪

  // 处理参数更改
  const handleParamsChange = (newParams) => {
    setParams(newParams)
  }

  // 重置参数
  const handleReset = () => {
    setParams({
      arrayData: [12, 34, 43, -25, 33, -9, -43, -12],
      tradingVolume: 2,
      riskMeasurementValue: 0,
    })
    setResults(null)
    setExecutionTime(null)
    setBruit(1) // 重置为含噪
  }

  // 应用模板参数
  const handleApplyTemplate = (templateParams) => {
    setParams(templateParams)
    messageApi.open({
      type: 'success',
      content: t('volumeReversal.template_loaded'),
    })
  }

  // 保存当前参数为模板
  const handleSaveAsTemplate = async () => {
    // 直接保存，不弹窗，自动生成模板名称
    const templateName = `${
      t('volumeReversal.template_prefix') || '模板'
    }-${new Date().toISOString()}`
    try {
      setSavingTemplate(true)
      console.log('准备保存模板:', {
        type: 21,
        name: templateName,
        param: params,
      })
      const result = await saveTemplate({
        name: templateName,
        type: 21, // VolumeReversal type
        param: JSON.stringify(params),
      })
      console.log('保存模板成功:', result)
      messageApi.open({
        type: 'success',
        content: t('volumeReversal.template_saved'),
      })
    } catch (error) {
      console.error('保存模板失败:', error)
      messageApi.open({
        type: 'error',
        content: t('volumeReversal.failed_to_save_template'),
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
          if (isFinished === 1) {
            // 执行中，2秒后再检查
            pollingTimerRef.current = setTimeout(() => {
              checkResult()
            }, 2000)
          } else if (isFinished === 2) {
            // 执行成功，获取结果
            const response = await getPythonResult({ requestId })
            console.log(response, 'response')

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

            // 处理响应数据
            let processedResponse = parsedResponse

            // 处理量子电路数据（如果有 QASM 代码）
            if (parsedResponse && parsedResponse.qasm) {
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

            setResults(processedResponse)
            setProgress(100)
            setLoading(false)
            messageApi.open({
              type: 'success',
              content: t('volumeReversal.running_success'),
            })
            pollingTimerRef.current = null
          } else {
            // 执行错误
            setLoading(false)
            messageApi.open({
              type: 'error',
              content: t('volumeReversal.running_failed'),
            })
            setResults(null)
            pollingTimerRef.current = null
          }
        } catch (error) {
          setLoading(false)
          messageApi.open({
            type: 'error',
            content: error.message || t('volumeReversal.running_failed'),
          })
          pollingTimerRef.current = null
        }
      }

      checkResult()
    } catch (error) {
      setLoading(false)
      messageApi.open({
        type: 'error',
        content: error.message || t('volumeReversal.running_failed'),
      })
      pollingTimerRef.current = null
    }
  }

  // 运行算法
  const handleRun = async () => {
    if (!params.arrayData || params.arrayData.length === 0) {
      messageApi.open({
        type: 'error',
        content: t('volumeReversal.please_enter_array_data'),
      })
      return
    }

    if (
      params.tradingVolume < 2 ||
      params.tradingVolume > params.arrayData.length
    ) {
      messageApi.open({
        type: 'error',
        content: t('volumeReversal.invalid_trading_volume'),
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
      const newArr = params.arrayData.filter(
        (it) => it !== null && it !== undefined
      )
      const requestData = {
        tradingVolume: params.tradingVolume,
        riskMeasurementValue: params.riskMeasurementValue,
        type: 21,
        arrayData: newArr,
        array: `[${newArr.join(',')}]`,
        bruit: bruit,
      }

      setProgress(30)
      setCurrentStep(1)

      const requestId = await callPython({ param: JSON.stringify(requestData) })

      console.log('收到 requestId:', requestId)
      calcingIdRef.current = requestId
      setProgress(50)
      setCurrentStep(2)

      // 开始轮询
      pollResults(requestId)
    } catch (error) {
      setLoading(false)
      messageApi.open({
        type: 'error',
        content: error.message || t('volumeReversal.algorithm_submit_failed'),
      })
    }
  }

  useEffect(() => {
    return () => {
      if (pollingTimerRef.current) {
        clearTimeout(pollingTimerRef.current)
      }
    }
  }, [])

  return (
    <div className="volume-reversal-page">
      {messageContextHolder}
      {/* 页面标题卡片 */}
      <Card className="page-header-card" bordered={false}>
        <div className="header-section">
          <div className="header-title">
            <ThunderboltOutlined className="title-icon" />
            <div className="header-text">
              <Title level={2} style={{ margin: 0 }}>
                {t('busi.volumeReversal')}
              </Title>
              <Paragraph
                style={{
                  margin: '8px 0 0 0',
                  color: '#8c8c8c',
                  fontSize: '15px',
                }}
              >
                {t('busi.volumeReversalDesc')}
              </Paragraph>
            </div>
          </div>
          <div className="header-image">
            <Image
              src={volumeReversalBg}
              alt="Volume Reversal"
              preview={{
                mask: (
                  <div style={{ fontSize: '14px' }}>
                    {t('volumeReversal.clickPreview')}
                  </div>
                ),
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
            {t('volumeReversal.algorithmDescription')}
          </Paragraph>

          <div className="example-section">
            <Title level={5} style={{ marginBottom: '10px', color: '#2c3e50' }}>
              {t('volumeReversal.exampleTitle')}
            </Title>
            <div className="example-list">
              <div className="example-item">
                <Text
                  strong
                  className="bullet"
                  style={{ color: '#faad14', fontSize: '14px' }}
                >
                  ·
                </Text>
                <Text
                  className="content"
                  style={{ fontSize: '13px', lineHeight: '1.6' }}
                >
                  {t('volumeReversal.exampleInput')}
                </Text>
              </div>
              <div className="example-item">
                <Text
                  strong
                  className="bullet"
                  style={{ color: '#faad14', fontSize: '14px' }}
                >
                  ·
                </Text>
                <Text
                  className="content"
                  style={{ fontSize: '13px', lineHeight: '1.6' }}
                >
                  {t('volumeReversal.exampleCase1')}
                </Text>
              </div>
              <div className="example-item">
                <Text
                  strong
                  className="bullet"
                  style={{ color: '#faad14', fontSize: '14px' }}
                >
                  ·
                </Text>
                <Text
                  className="content"
                  style={{ fontSize: '13px', lineHeight: '1.6' }}
                >
                  {t('volumeReversal.exampleCase2')}
                </Text>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* 主要内容区域 */}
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
              <span>{t('volumeReversal.paramSetting')}</span>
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
                  ? t('volumeReversal.running')
                  : t('volumeReversal.runAlgorithm')}
              </Button>
              <Tooltip title={t('volumeReversal.load_template_tip')}>
                <Button
                  type="default"
                  icon={<FolderOpenOutlined />}
                  onClick={() => setTemplateDrawerOpen(true)}
                  style={{ borderRadius: 6 }}
                >
                  {t('volumeReversal.load_template')}
                </Button>
              </Tooltip>
              <Tooltip title={t('volumeReversal.save_template_tip')}>
                <Button
                  type="default"
                  icon={<SaveOutlined />}
                  onClick={handleSaveAsTemplate}
                  loading={savingTemplate}
                  style={{ borderRadius: 6 }}
                >
                  {t('volumeReversal.save_template')}
                </Button>
              </Tooltip>
              <Button
                type="default"
                onClick={handleReset}
                style={{ borderRadius: 6 }}
              >
                {t('volumeReversal.reset')}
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
              alt={t('volumeReversal.bruitConfig')}
              src={noiseParamIcon}
              style={{ width: '16px', height: '16px' }}
            />
            <Text strong style={{ fontSize: 14 }}>
              {t('volumeReversal.bruitConfig')}
            </Text>
            <Switch
              checked={bruit === 1}
              onChange={(checked) => setBruit(checked ? 1 : 0)}
              checkedChildren={t('volumeReversal.bruit')}
              unCheckedChildren={t('volumeReversal.noBruit')}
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
                <span>{t('volumeReversal.executionProgress')}</span>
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
                    {currentStep === 0 && t('volumeReversal.preparing_params')}
                    {currentStep === 1 &&
                      t('volumeReversal.submitting_algorithm')}
                    {currentStep === 2 && t('volumeReversal.executing')}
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
          />
        </div>
      </div>

      {/* 模板抽屉 */}
      <TemplateDrawer
        open={templateDrawerOpen}
        onClose={() => setTemplateDrawerOpen(false)}
        type={21}
        onApply={handleApplyTemplate}
      />
    </div>
  )
}
