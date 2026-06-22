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
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { DataSourceNotice } from '@/components'
import DataPrepare from './DataPrepare'
import ModuleSelect from './ModuleSelect'
import ParamSetting from './ParamSetting'
import ResultDisplay from './ResultDisplay'
import { callPython, isPythonFinished, getPythonResult } from '@/api/quantum'
import portfolioOptimizationBg from '@/assets/application/portfolio-optimization.jpg'
import polynomialSpeedupImg from '@/assets/images/be21bad331125219df711ac1a7abb22e.png'
import './index.less'

const { Title, Paragraph, Text } = Typography

const SAMPLE_STOCKS = [
  { scode: '600519SH', code: '600519', sname: '贵州茅台', name: '贵州茅台酒股份有限公司', market: 1, marketName: '上海证券交易所', kind: 1, kindName: '股票', price: 1498.00 },
  { scode: '600036SH', code: '600036', sname: '招商银行', name: '招商银行股份有限公司', market: 1, marketName: '上海证券交易所', kind: 1, kindName: '股票', price: 36.80 },
  { scode: '601318SH', code: '601318', sname: '中国平安', name: '中国平安保险(集团)股份有限公司', market: 1, marketName: '上海证券交易所', kind: 1, kindName: '股票', price: 43.52 },
  { scode: '601398SH', code: '601398', sname: '工商银行', name: '中国工商银行股份有限公司', market: 1, marketName: '上海证券交易所', kind: 1, kindName: '股票', price: 6.21 },
  { scode: '300750SZ', code: '300750', sname: '宁德时代', name: '宁德时代新能源科技股份有限公司', market: 2, marketName: '深圳证券交易所', kind: 1, kindName: '股票', price: 203.50 },
  { scode: '002594SZ', code: '002594', sname: '比亚迪', name: '比亚迪股份有限公司', market: 2, marketName: '深圳证券交易所', kind: 1, kindName: '股票', price: 278.40 },
]

export default function PortfolioOptimization() {
  const { t } = useTranslation()
  const [messageApi, messageContextHolder] = message.useMessage()
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState(null)
  const calcingIdRef = useRef(null) // 褰撳墠姝ｅ湪璁＄畻鐨剅equestId
  const pollingTimerRef = useRef(null) // 杞瀹氭椂鍣?

  // 鏁版嵁鍑嗗 - 璇佸埜鍒楄〃 (浠呭瓨鍌ㄧ敤鎴烽€夋嫨鐨勮瘉鍒?
  const [selectedSecurities, setSelectedSecurities] = useState([])

  // 妯″潡閫夋嫨
  const [scaleModel, setScaleModel] = useState(1)
  const [lambdaModel, setLambdaModel] = useState(2)

  // 鍙傛暟閰嶇疆
  const [params, setParams] = useState({
    phaseQubitsNumber: 2,
    epsi: 0.0001,
  })

  // UI状态
  const [currentStep, setCurrentStep] = useState(0)
  const [showComplexityAnalysis, setShowComplexityAnalysis] = useState(false)

  // 閲嶇疆鎵€鏈夊弬鏁?
  const handleResetParams = () => {
    // 娓呯┖鎵€鏈夊弬鏁?
    setSelectedSecurities([])
    setScaleModel(1)
    setLambdaModel(2)
    setParams({
      phaseQubitsNumber: 1,
      epsi: 0.0001,
    })
    setResults(null)
    messageApi.open({
      type: 'success',
      content: t('optionPricing.resetParams'),
    })
  }

  // 鑾峰彇 Scale Model 鏄剧ず鏂囨湰
  const getScaleModelLabel = (value) => {
    return value === 1
      ? t('portfolioOptimization.scaleModel1')
      : t('portfolioOptimization.scaleModel2')
  }

  // 鑾峰彇 Lambda Model 鏄剧ず鏂囨湰
  const getLambdaModelLabel = (value) => {
    return value === 1
      ? t('portfolioOptimization.lambdaModel1')
      : t('portfolioOptimization.lambdaModel2')
  }

  // 娓呯悊杞瀹氭椂鍣?
  useEffect(() => {
    return () => {
      if (pollingTimerRef.current) {
        clearTimeout(pollingTimerRef.current)
      }
      calcingIdRef.current = null
    }
  }, [])

  // 杞妫€鏌ヤ换鍔＄姸鎬?
  const loopRun = async (requestId) => {
    if (!calcingIdRef.current || calcingIdRef.current !== requestId) {
      return
    }

    try {
      console.log('杞鐘舵€侊紝requestId:', requestId)
      const status = await isPythonFinished({ requestId })

      if (status === 1) {
        // 鎵ц涓?
        setProgress((prev) => Math.min(prev + 10, 70)) // 閫愭澧炲姞杩涘害
        pollingTimerRef.current = setTimeout(() => {
          loopRun(requestId)
        }, 2000)
      } else if (status === 2) {
        // 鎵ц鎴愬姛
        setProgress(80)
        await getResult(requestId)
      } else {
        // 鎵ц澶辫触
        throw new Error('璁＄畻澶辫触')
      }
    } catch (error) {
      console.error('杞杩囩▼鍑洪敊:', error)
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

  // 鑾峰彇璁＄畻缁撴灉
  const getResult = async (requestId) => {
    if (!calcingIdRef.current || calcingIdRef.current !== requestId) {
      return
    }

    try {
      const result = await getPythonResult({ requestId })
      setResults({ data: JSON.parse(result), requestId })
      setProgress(100)
      setLoading(false)
      setCurrentStep(3) // 璺宠浆鍒扮粨鏋滄楠?
      messageApi.open({
        type: 'success',
        content: t('common.success'),
      })
      calcingIdRef.current = null
    } catch (error) {
      console.error('鑾峰彇缁撴灉澶辫触:', error)
      messageApi.open({
        type: 'error',
        content: t('common.failed'),
      })
      setLoading(false)
      setResults(null)
      calcingIdRef.current = null
    }
  }

  // 杩愯浼樺寲绠楁硶
  const handleRunOptimization = async () => {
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
    setCurrentStep(2) // 璺宠浆鍒拌繍琛屾楠?

    // 娓呯悊涔嬪墠鐨勮疆璇?
    if (pollingTimerRef.current) {
      clearTimeout(pollingTimerRef.current)
    }

    try {
      // 鏋勫缓鍙傛暟鏁版嵁
      const paramData = {
        type: '11', // 鎶曡祫缁勫悎浼樺寲绫诲瀷
        scaleModel: scaleModel,
        lambdaModel: lambdaModel,
        vcScode: selectedSecurities.map((item) => item.scode).join(','),
        phaseQubitsNumber: params.phaseQubitsNumber,
        epsi: params.epsi,
      }

      setProgress(20)

      // 璋冪敤鍚庣API
      const requestId = await callPython({
        param: JSON.stringify(paramData),
      })

      console.log('鏀跺埌 requestId:', requestId)
      calcingIdRef.current = requestId
      setProgress(40)

      // 寮€濮嬭疆璇?
      loopRun(requestId)
    } catch (error) {
      messageApi.open({
        type: 'error',
        content: t('common.failed') + ': ' + (error.message || '鏈煡閿欒'),
      })
      console.error('Optimization execution error:', error)
      setLoading(false)
      setResults(null)
    }
  }

  return (
    <div className="portfolio-optimization-page">
      {messageContextHolder}
      {/* 椤甸潰鏍囬鍜岀畻娉曚粙缁?*/}
      <Card className="page-header-card">
        <div className="header-section">
          <div className="header-title">
            <RocketOutlined className="title-icon" />
            <div className="header-text">
              <Title level={2} style={{ margin: 0 }}>
                {t('portfolioOptimization.title')}
              </Title>
              <Paragraph
                style={{
                  margin: '8px 0 0 0',
                  color: '#8c8c8c',
                  fontSize: '15px',
                }}
              >
                {t('portfolioOptimization.subtitle')}
              </Paragraph>
            </div>
          </div>
          <div className="header-image">
            <Image
              src={portfolioOptimizationBg}
              alt="Portfolio Optimization"
              preview={{
                mask: <div style={{ fontSize: '14px' }}>鐐瑰嚮棰勮</div>,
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
            {t('portfolioOptimization.algorithmDescription')}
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
                  路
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
                  路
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
                  路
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

          <div className="complexity-section">
            <div className="complexity-title">
              <BarChartOutlined />
              <span>{'\u7b97\u6cd5\u590d\u6742\u5ea6\u5206\u6790'}</span>
            </div>
            <div className="complexity-actions">
              <Button
                type={showComplexityAnalysis ? 'primary' : 'default'}
                icon={<BarChartOutlined />}
                onClick={() => setShowComplexityAnalysis((visible) => !visible)}
              >
                {'\u590d\u6742\u5ea6\u5206\u6790\u4f18\u5316'}
              </Button>
            </div>
            {showComplexityAnalysis && (
              <div className="complexity-inline-panel">
                <div className="complexity-panel-header">
                  <div>
                    <Text strong>{'\u591a\u9879\u5f0f\u52a0\u901f\u590d\u6742\u5ea6\u5206\u6790'}</Text>
                    <span>Polynomial speedup benchmark</span>
                  </div>
                </div>
                <div className="complexity-image-frame">
                  <img src={polynomialSpeedupImg} alt="complexity analysis optimization" />
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* 涓昏鍐呭鍖?- 鍙傝€?QuantumFinance 甯冨眬 */}
      <div className="main-content">
        {/* 宸︿晶鍙傛暟閰嶇疆 */}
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
                onClick={handleRunOptimization}
                loading={loading}
                disabled={selectedSecurities.length === 0}
                style={{ borderRadius: 6, marginLeft: 4 }}
              >
                {loading
                  ? t('optionPricing.running')
                  : t('portfolioOptimization.runOptimization')}
              </Button>
            </div>
          </div>

          {/* 鏁版嵁鍑嗗涓庨€夋嫨 */}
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
              displayStocks={SAMPLE_STOCKS}
            />
          </div>

          {/* 妯″潡閫夋嫨 */}
          <div style={{ marginBottom: 12 }}>
            <Text
              strong
              style={{ fontSize: 13, display: 'block', marginBottom: 6 }}
            >
              {t('portfolioOptimization.moduleSelect')}
            </Text>
            <ModuleSelect
              scaleModel={scaleModel}
              lambdaModel={lambdaModel}
              onScaleModelChange={setScaleModel}
              onLambdaModelChange={setLambdaModel}
            />
          </div>

          {/* 鍙傛暟璁剧疆 */}
          <div style={{ marginBottom: 12 }}>
            <Text
              strong
              style={{ fontSize: 13, display: 'block', marginBottom: 6 }}
            >
              {t('portfolioOptimization.paramSet')}
            </Text>
            <ParamSetting params={params} onParamsChange={setParams} />
          </div>


        </Card>

        {/* 鍙充晶缁撴灉灞曠ず */}
        <div className="result-panel">
          {/* 杩愯杩涘害 */}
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

          {/* 缁撴灉鏄剧ず */}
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
