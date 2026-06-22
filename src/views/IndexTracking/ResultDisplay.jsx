import { useEffect, useRef } from 'react'
import { Row, Col, Card, Table, Tag, Statistic } from 'antd'
import { useTranslation } from 'react-i18next'
import * as echarts from 'echarts'
import {
  RiseOutlined,
  FallOutlined,
  StockOutlined,
  DollarOutlined,
  ThunderboltOutlined,
  BarChartOutlined,
} from '@ant-design/icons'
import './ResultDisplay.less'

export default function ResultDisplay({ results }) {
  const { t } = useTranslation()
  const trainChartRef = useRef(null)
  const valChartRef = useRef(null)
  const trainChartInstance = useRef(null)
  const valChartInstance = useRef(null)

  const data = results?.data
  if (!data) return null

  const solver = data.solver
  const k = data.k
  const selectedCount = data.assetCountInUse
  const capitalUsed = data.totalCapitalUsed
  const energy = data.energy
  const teTrain = data.teTrain
  const teVal = data.teVal
  const holdings = data.holdings || []
  const yTrain = data.indexReturnsTrain || []
  const yVal = data.indexReturnsVal || []
  const pTrain = data.portfolioReturnsTrain || []
  const pVal = data.portfolioReturnsVal || []

  const selectedHoldings = holdings.filter((h) => h.selectedFlag === 1)

  const teTrainPct = teTrain != null ? (teTrain * 100).toFixed(4) : '-'
  const teValPct = teVal != null ? (teVal * 100).toFixed(4) : '-'
  const isQAOA = solver === 'qaoa'

  // 图表颜色
  const COLOR_INDEX = '#5470C6'
  const COLOR_PORTFOLIO = '#91CC75'

  const buildChartOption = (yData, pData, title) => {
    const xData = yData.map((_, i) => `T${i + 1}`)
    return {
      backgroundColor: 'transparent',
      grid: { left: 16, right: 16, top: 40, bottom: 36, containLabel: true },
      legend: {
        data: [t('indexTracking.indexReturn'), t('indexTracking.portfolioReturn')],
        top: 4,
        textStyle: { fontSize: 12, color: '#595959' },
      },
      tooltip: {
        trigger: 'axis',
        formatter: (params) =>
          params.map((p) => `${p.marker}${p.seriesName}: ${(p.value * 100).toFixed(4)}%`).join('<br/>'),
      },
      xAxis: {
        type: 'category',
        data: xData,
        axisLine: { lineStyle: { color: '#e8e8e8' } },
        axisTick: { show: false },
        axisLabel: { color: '#8c8c8c', fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        axisLabel: { formatter: (v) => (v * 100).toFixed(2) + '%', color: '#8c8c8c', fontSize: 11 },
        splitLine: { lineStyle: { color: '#f0f0f0', type: 'dashed' } },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [
        {
          name: t('indexTracking.indexReturn'),
          type: 'line',
          data: yData,
          smooth: true,
          symbol: 'circle',
          symbolSize: 5,
          itemStyle: { color: COLOR_INDEX },
          lineStyle: { color: COLOR_INDEX, width: 2 },
          areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(84,112,198,0.15)' }, { offset: 1, color: 'rgba(84,112,198,0)' }] } },
        },
        {
          name: t('indexTracking.portfolioReturn'),
          type: 'line',
          data: pData,
          smooth: true,
          symbol: 'circle',
          symbolSize: 5,
          itemStyle: { color: COLOR_PORTFOLIO },
          lineStyle: { color: COLOR_PORTFOLIO, width: 2 },
          areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(145,204,117,0.15)' }, { offset: 1, color: 'rgba(145,204,117,0)' }] } },
        },
      ],
    }
  }

  useEffect(() => {
    if (!trainChartRef.current || !yTrain.length) return
    if (!trainChartInstance.current) trainChartInstance.current = echarts.init(trainChartRef.current)
    trainChartInstance.current.setOption(buildChartOption(yTrain, pTrain))
    const onResize = () => trainChartInstance.current?.resize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [yTrain, pTrain, t])

  useEffect(() => {
    if (!valChartRef.current || !yVal.length) return
    if (!valChartInstance.current) valChartInstance.current = echarts.init(valChartRef.current)
    valChartInstance.current.setOption(buildChartOption(yVal, pVal))
    const onResize = () => valChartInstance.current?.resize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [yVal, pVal, t])

  useEffect(() => () => {
    trainChartInstance.current?.dispose()
    valChartInstance.current?.dispose()
  }, [])

  const holdingColumns = [
    {
      title: '代码', dataIndex: 'ticker', key: 'ticker',
      render: (v) => <span style={{ fontWeight: 600, color: '#1890ff' }}>{v}</span>,
    },
    {
      title: '手数', dataIndex: 'lots', key: 'lots', align: 'right',
      render: (v) => <span style={{ fontWeight: 500 }}>{v}</span>,
    },
    {
      title: '股数', dataIndex: 'shares', key: 'shares', align: 'right',
    },
    {
      title: '参考价', dataIndex: 'priceRef', key: 'priceRef', align: 'right',
      render: (v) => v?.toFixed(2),
    },
    {
      title: '归一化权重', dataIndex: 'weightNorm', key: 'weightNorm', align: 'right',
      render: (v) => {
        const pct = (v * 100).toFixed(2)
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
            <div style={{ width: 60, height: 6, background: '#f0f0f0', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: '#5470C6', borderRadius: 3 }} />
            </div>
            <span style={{ minWidth: 42, textAlign: 'right' }}>{pct}%</span>
          </div>
        )
      },
    },
    {
      title: '占用资金', dataIndex: 'capitalUsed', key: 'capitalUsed', align: 'right',
      render: (v) => <span style={{ color: '#52c41a', fontWeight: 500 }}>¥{v?.toLocaleString()}</span>,
    },
  ]

  return (
    <div className="it-result">
      {/* 顶部 KPI 卡片 */}
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <div className="kpi-card kpi-solver">
            <div className="kpi-icon"><ThunderboltOutlined /></div>
            <div className="kpi-body">
              <div className="kpi-label">求解器</div>
              <div className="kpi-value">
                <Tag color={isQAOA ? 'purple' : 'blue'} style={{ fontSize: 13, padding: '2px 10px' }}>
                  {isQAOA ? 'QAOA' : 'SA'}
                </Tag>
              </div>
            </div>
          </div>
        </Col>
        <Col span={6}>
          <div className="kpi-card kpi-assets">
            <div className="kpi-icon"><StockOutlined /></div>
            <div className="kpi-body">
              <div className="kpi-label">选中资产 / K</div>
              <div className="kpi-value">{selectedCount} <span className="kpi-sub">/ {k}</span></div>
            </div>
          </div>
        </Col>
        <Col span={6}>
          <div className="kpi-card kpi-te-train">
            <div className="kpi-icon"><RiseOutlined /></div>
            <div className="kpi-body">
              <div className="kpi-label">训练集追踪误差</div>
              <div className="kpi-value">{teTrainPct}<span className="kpi-unit">%</span></div>
            </div>
          </div>
        </Col>
        <Col span={6}>
          <div className="kpi-card kpi-te-val">
            <div className="kpi-icon"><FallOutlined /></div>
            <div className="kpi-body">
              <div className="kpi-label">验证集追踪误差</div>
              <div className="kpi-value">{teValPct}<span className="kpi-unit">%</span></div>
            </div>
          </div>
        </Col>
      </Row>

      {/* 资金 + Energy */}
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <div className="info-band">
            <DollarOutlined style={{ color: '#52c41a', marginRight: 8 }} />
            <span style={{ color: '#8c8c8c', marginRight: 8 }}>总占用资金</span>
            <span style={{ fontWeight: 600, fontSize: 16, color: '#262626' }}>
              ¥{capitalUsed?.toLocaleString()}
            </span>
          </div>
        </Col>
        <Col span={12}>
          <div className="info-band">
            <BarChartOutlined style={{ color: '#722ed1', marginRight: 8 }} />
            <span style={{ color: '#8c8c8c', marginRight: 8 }}>QUBO 能量</span>
            <span style={{ fontWeight: 600, fontSize: 16, color: '#262626' }}>
              {energy != null ? energy.toFixed(4) : '-'}
            </span>
          </div>
        </Col>
      </Row>

      {/* 持仓明细 */}
      <Card
        size="small"
        title={<span style={{ fontWeight: 600 }}>持仓明细（已选 {selectedHoldings.length} 只）</span>}
        style={{ marginBottom: 16, borderRadius: 10 }}
        styles={{ header: { borderBottom: '2px solid #f0f0f0' } }}
      >
        <Table
          dataSource={selectedHoldings}
          columns={holdingColumns}
          rowKey="ticker"
          size="small"
          pagination={false}
          rowClassName={() => 'holding-row'}
        />
      </Card>

      {/* 追踪对比图 */}
      <Row gutter={[12, 0]}>
        <Col xs={24} lg={12}>
          <Card
            size="small"
            title={
              <span style={{ fontWeight: 600 }}>
                📈 训练集追踪对比
                <span style={{ fontSize: 12, color: '#8c8c8c', marginLeft: 8, fontWeight: 400 }}>
                  TE = {teTrainPct}%
                </span>
              </span>
            }
            style={{ borderRadius: 10 }}
          >
            <div ref={trainChartRef} style={{ height: 240 }} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            size="small"
            title={
              <span style={{ fontWeight: 600 }}>
                📊 验证集追踪对比
                <span style={{ fontSize: 12, color: '#8c8c8c', marginLeft: 8, fontWeight: 400 }}>
                  TE = {teValPct}%
                </span>
              </span>
            }
            style={{ borderRadius: 10 }}
          >
            <div ref={valChartRef} style={{ height: 240 }} />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
