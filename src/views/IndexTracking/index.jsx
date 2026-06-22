import { useState, useRef, useEffect } from 'react'
import { Card, Button, message, Progress, Alert, Typography, Divider } from 'antd'
import {
  RocketOutlined, SettingOutlined, ThunderboltOutlined, BarChartOutlined, InfoCircleOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { DataSourceNotice } from '@/components'
import DataPrepare from './DataPrepare'
import ParamSetting from './ParamSetting'
import ResultDisplay from './ResultDisplay'
import { callPython, isPythonFinished, getPythonResult } from '@/api/quantum'
import indexTrackingComplexityImg from '@/assets/images/949a07a2e84d92b647798390aad4b211.png'
import './index.less'

const { Title, Paragraph, Text } = Typography

const SAMPLE_STOCKS = [
  { scode: '600519SH', code: '600519', sname: '贵州茅台', name: '贵州茅台酒股份有限公司', market: 1, marketName: '上海证券交易所', kind: 1, kindName: '股票' },
  { scode: '600036SH', code: '600036', sname: '招商银行', name: '招商银行股份有限公司', market: 1, marketName: '上海证券交易所', kind: 1, kindName: '股票' },
  { scode: '601318SH', code: '601318', sname: '中国平安', name: '中国平安保险(集团)股份有限公司', market: 1, marketName: '上海证券交易所', kind: 1, kindName: '股票' },
  { scode: '601398SH', code: '601398', sname: '工商银行', name: '中国工商银行股份有限公司', market: 1, marketName: '上海证券交易所', kind: 1, kindName: '股票' },
  { scode: '300750SZ', code: '300750', sname: '宁德时代', name: '宁德时代新能源科技股份有限公司', market: 2, marketName: '深圳证券交易所', kind: 1, kindName: '股票' },
  { scode: '002594SZ', code: '002594', sname: '比亚迪', name: '比亚迪股份有限公司', market: 2, marketName: '深圳证券交易所', kind: 1, kindName: '股票' },
]

export default function IndexTracking() {
  const { t } = useTranslation()
  const [messageApi, messageContextHolder] = message.useMessage()
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState(null)
  const [showComplexityAnalysis, setShowComplexityAnalysis] = useState(false)
  const calcingIdRef = useRef(null)
  const pollingTimerRef = useRef(null)

  // 数据选择
  const [indexSecurity, setIndexSecurity] = useState(null)       // 追踪指数
  const [assetSecurities, setAssetSecurities] = useState([])     // 候选资产

  // 算法参数
  const [params, setParams] = useState({
    k: 2,
    lotBits: 2,
    valFrac: 0.2,
    notional: 100000,
    boardLot: 100,
    solver: 'sa_python',
  })

  useEffect(() => {
    return () => {
      if (pollingTimerRef.current) clearTimeout(pollingTimerRef.current)
      calcingIdRef.current = null
    }
  }, [])

  const loopRun = async (requestId) => {
    if (!calcingIdRef.current || calcingIdRef.current !== requestId) return
    try {
      const status = await isPythonFinished({ requestId })
      if (status === 1) {
        setProgress((prev) => Math.min(prev + 10, 70))
        pollingTimerRef.current = setTimeout(() => loopRun(requestId), 2000)
      } else if (status === 2) {
        setProgress(80)
        await getResult(requestId)
      } else {
        throw new Error('计算失败')
      }
    } catch {
      messageApi.open({ type: 'error', content: t('common.failed') })
      setLoading(false)
      setProgress(0)
      setResults(null)
      calcingIdRef.current = null
    }
  }

  const getResult = async (requestId) => {
    if (!calcingIdRef.current || calcingIdRef.current !== requestId) return
    try {
      const result = await getPythonResult({ requestId })
      const parsed = JSON.parse(result)
      console.log('[IndexTracking] parsed result:', parsed)
      setResults({ data: parsed, requestId })
      setProgress(100)
      setLoading(false)
      messageApi.open({ type: 'success', content: t('common.success') })
      calcingIdRef.current = null
    } catch {
      messageApi.open({ type: 'error', content: t('common.failed') })
      setLoading(false)
      setResults(null)
      calcingIdRef.current = null
    }
  }

  const handleRun = async () => {
    // 校验：必须有指数和至少一只资产
    if (!indexSecurity) {
      messageApi.open({ type: 'warning', content: '请先选择追踪指数' }); return
    }
    if (assetSecurities.length === 0) {
      messageApi.open({ type: 'warning', content: '请至少添加一只候选资产' }); return
    }

    setLoading(true)
    setProgress(0)
    setResults(null)
    if (pollingTimerRef.current) clearTimeout(pollingTimerRef.current)

    try {
      const paramData = {
        type: '41',
        // 证券模式：传 indexScode + vcScode，后端自动获取价格
        indexScode: indexSecurity.scode,
        vcScode: assetSecurities.map((s) => s.scode).join(','),
        k: params.k,
        lotBits: params.lotBits,
        valFrac: params.valFrac,
        notional: params.notional,
        boardLot: params.boardLot,
        solver: params.solver,
      }

      setProgress(20)
      const requestId = await callPython({ param: JSON.stringify(paramData) })
      calcingIdRef.current = requestId
      setProgress(40)
      loopRun(requestId)
    } catch (error) {
      messageApi.open({ type: 'error', content: t('common.failed') + ': ' + (error.message || '') })
      setLoading(false)
      setResults(null)
    }
  }

  const handleReset = () => {
    setIndexSecurity(null)
    setAssetSecurities([])
    setParams({ k: 2, lotBits: 2, valFrac: 0.2, notional: 100000, boardLot: 100, solver: 'sa_python' })
    setResults(null)
    messageApi.open({ type: 'success', content: t('common.reset') })
  }

  const canRun = indexSecurity && assetSecurities.length > 0

  return (
    <div className="index-tracking-page">
      {messageContextHolder}

      <Card className="page-header-card">
        <div className="header-section">
          <div className="header-title">
            <RocketOutlined className="title-icon" />
            <div className="header-text">
              <Title level={2} style={{ margin: 0 }}>{t('indexTracking.title')}</Title>
              <Paragraph style={{ margin: '8px 0 0 0', color: '#8c8c8c', fontSize: '15px' }}>
                {t('indexTracking.subtitle')}
              </Paragraph>
            </div>
          </div>
        </div>

        <Divider style={{ margin: '16px 0 14px 0' }} />

        <div className="algorithm-description">
          <Paragraph style={{ fontSize: '14px', lineHeight: '1.7', color: '#595959', marginBottom: '12px' }}>
            {t('indexTracking.algorithmDescription')}
          </Paragraph>
          <div className="example-section">
            <Title level={5} style={{ marginBottom: '10px', color: '#2c3e50' }}>{t('indexTracking.exampleTitle')}</Title>
            <div className="example-list">
              {['exampleInput', 'exampleProcess', 'exampleOutput'].map((key) => (
                <div className="example-item" key={key}>
                  <Text strong className="bullet" style={{ color: '#1890ff', fontSize: '14px' }}>·</Text>
                  <Text className="content" style={{ fontSize: '13px', lineHeight: '1.6' }}>
                    {t(`indexTracking.${key}`)}
                  </Text>
                </div>
              ))}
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
                {'\u590d\u6742\u5ea6\u5206\u6790'}
              </Button>
            </div>
            {showComplexityAnalysis && (
              <div className="complexity-inline-panel">
                <div className="complexity-panel-header">
                  <div>
                    <Text strong>{'\u6307\u6570\u8ffd\u8e2a\u590d\u6742\u5ea6\u5206\u6790'}</Text>
                    <span>Complexity analysis benchmark</span>
                  </div>
                </div>
                <div className="complexity-image-frame">
                  <img src={indexTrackingComplexityImg} alt="index tracking complexity analysis" />
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      <div className="main-content">
        {/* 左侧配置 */}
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
              <span>{t('indexTracking.paramConfig')}</span>
            </div>
            <div
              className="action-buttons-top"
              style={{ display: 'flex', gap: 4, alignItems: 'center' }}
            >
              <Button
                type="text"
                onClick={handleReset}
              >
                {t('common.reset')}
              </Button>
              <Divider type="vertical" style={{ margin: '0 8px' }} />
              <Button
                type="primary"
                icon={<RocketOutlined />}
                onClick={handleRun}
                loading={loading}
                disabled={!canRun}
                style={{ borderRadius: 6, marginLeft: 4 }}
              >
                {loading
                  ? t('optionPricing.running')
                  : t('indexTracking.runAlgorithm')}
              </Button>
            </div>
          </div>

          {/* 数据选择 */}
          <div style={{ marginBottom: 14 }}>
            <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>
              数据选择
            </Text>
            <DataSourceNotice title="证券数据来源" />
            <DataPrepare
              indexSecurity={indexSecurity}
              assetSecurities={assetSecurities}
              onIndexChange={setIndexSecurity}
              onAssetsChange={setAssetSecurities}
              displayStocks={SAMPLE_STOCKS}
            />
          </div>

          {/* 算法参数 */}
          <div style={{ marginBottom: 14 }}>
            <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>
              算法参数
            </Text>
            <ParamSetting params={params} onParamsChange={setParams} />
          </div>


        </Card>

        {/* 右侧结果 */}
        <div className="result-panel">
          {loading && (
            <Card className="steps-card" bordered={false}>
              <div className="card-title">
                <ThunderboltOutlined />
                <span>{t('indexTracking.executionProgress')}</span>
              </div>
              <div className="steps-content">
                <Progress type="circle" percent={progress} width={80} />
                <div className="progress-text">
                  <p>{t('optionPricing.running')}</p>
                  <span>已连接ArcticDB，运行中</span>
                </div>
              </div>
            </Card>
          )}

          <Card
            className="result-card"
            bordered={false}
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <BarChartOutlined />
                <span>{t('indexTracking.results')}</span>
              </div>
            }
          >
            {!loading && !results && (
              <div className="no-results">
                <Alert message={t('indexTracking.noResults')} type="info" showIcon />
              </div>
            )}
            {!loading && results && <ResultDisplay results={results} />}
          </Card>
        </div>
      </div>
    </div>
  )
}
