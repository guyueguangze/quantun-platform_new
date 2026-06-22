import { useState, useEffect, useRef } from 'react'
import { Select, Row, Col, Spin, Card, Typography } from 'antd'
import { FundProjectionScreenOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { profitCompare } from '@/api/quantum'
import Circuit from '@/components/Circuit'
import * as echarts from 'echarts'
import './ResultDisplay.less'
import { convertQasmToCircuitData } from '@/utils/quantumCircuit'

const { Title, Text } = Typography

export default function ResultDisplay({ results, loading }) {
  const { t } = useTranslation()
  const [chartType, setChartType] = useState(1) // 1: 交易量, 2: 优化权重
  const [backDays, setBackDays] = useState(60)
  const [backtestLoading, setBacktestLoading] = useState(false)
  const [backtestData, setBacktestData] = useState(null)
  const [circuitDatas, setcircuitDatas] = useState(null)
  useEffect(() => {
    const loadCircuitData = async () => {
      // 获取 QASM 代码 - 支持多种可能的字段名
      const qasmCode =
        results?.data.qasm || results?.qasmCode || results?.openqasm || null
      // console.log('qasmCode', qasmCode)
      // console.log('results', results)

      if (qasmCode && qasmCode.trim() !== '') {
        try {
          const circuitData = await convertQasmToCircuitData(qasmCode)
          // console.log('circuitData', circuitData)
          setcircuitDatas(circuitData)
        } catch (error) {
          console.error('加载电路数据失败:', error)
          // 不阻断页面渲染，只是不显示电路图
          setcircuitDatas(null)
        }
      } else {
        console.warn('未找到有效的 QASM 代码')
        setcircuitDatas(null)
      }
    }

    if (results) {
      loadCircuitData()
    }
  }, [results])

  const barChartRef = useRef(null)
  const lineChartRef = useRef(null)
  const barChartInstanceRef = useRef(null)
  const lineChartInstanceRef = useRef(null)

  const chartTypeOptions = [
    { value: 1, label: t('portfolioOptimization.transactionVolume') },
    { value: 2, label: t('portfolioOptimization.optimizedWeight') },
  ]

  const backDaysOptions = [
    { value: 30, label: '30' },
    { value: 60, label: '60' },
    { value: 90, label: '90' },
  ]

  const colorConfig = [
    '#5470C6',
    '#91CC75',
    '#FAC858',
    '#EE6666',
    '#73C0DE',
    '#3BA272',
    '#FC8452',
    '#9A60B4',
    '#EA7CCC',
  ]
  // console.log('results', results.data)

  // 绘制投资组合权重柱状图
  useEffect(() => {
    console.log('投资组合优化-results:', results)

    if (!results || !barChartRef.current) return

    if (!barChartInstanceRef.current) {
      barChartInstanceRef.current = echarts.init(barChartRef.current)
    }

    const chart = barChartInstanceRef.current

    // 处理多种数据格式
    let resultData = []
    if (Array.isArray(results?.data?.data)) {
      resultData = results.data.data
    } else if (Array.isArray(results?.data)) {
      resultData = results.data
    } else if (Array.isArray(results)) {
      resultData = results
    }

    console.log('处理后的 resultData:', resultData)

    if (!Array.isArray(resultData) || resultData.length === 0) {
      console.warn('没有有效的结果数据')
      return
    }

    // 根据类型过滤数据
    const filteredData = resultData.filter(
      (item) => item.weightFlag === (chartType === 1 ? 0 : 1)
    )

    const option = {
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: filteredData.map((item) => item.vcName.replace('修改后', '')),
        axisLabel: {
          rotate: 30,
        },
      },
      yAxis: {
        type: 'value',
        name:
          chartType === 1
            ? t('portfolioOptimization.transactionVolume')
            : t('portfolioOptimization.optimizedWeight'),
      },
      series: [
        {
          type: 'bar',
          barMaxWidth: 50,
          data: filteredData.map((item, index) => ({
            value: chartType === 1 ? item.weight : item.weight * 100,
            itemStyle: {
              color: colorConfig[index % colorConfig.length],
            },
          })),
        },
      ],
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
        formatter: (params) => {
          const param = params[0]
          const value =
            chartType === 1
              ? param.value.toFixed(0)
              : param.value.toFixed(2) + '%'
          return `${param.name}<br/>${param.seriesName}: ${value}`
        },
      },
    }

    chart.setOption(option)

    // Create resize handler that checks if chart is still valid
    const handleResize = () => {
      if (chart && !chart.isDisposed()) {
        chart.resize()
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [results, chartType, t])

  // 获取回测数据
  useEffect(() => {
    if (!results?.requestId) {
      console.warn('投资组合优化: 缺少 requestId，无法获取回测数据')
      return
    }

    const fetchBacktestData = async () => {
      console.log(
        '开始获取回测数据，requestId:',
        results.requestId,
        'backDays:',
        backDays
      )
      setBacktestLoading(true)
      try {
        const data = await profitCompare({
          backDays,
          requestId: results.requestId,
        })
        console.log('回测数据获取成功:', data)
        setBacktestData(data)
      } catch (error) {
        console.error('获取回测数据失败:', error)
      } finally {
        setBacktestLoading(false)
      }
    }

    fetchBacktestData()
  }, [results, backDays])

  // 绘制回测收益对比折线图
  useEffect(() => {
    if (!backtestData) {
      console.log('回测数据为空，跳过图表渲染')
      return
    }

    if (!lineChartRef.current) {
      console.warn('折线图容器未就绪')
      return
    }

    console.log('开始绘制回测收益对比图表，数据:', backtestData)

    if (!lineChartInstanceRef.current) {
      lineChartInstanceRef.current = echarts.init(lineChartRef.current)
    }

    const chart = lineChartInstanceRef.current

    // 验证数据格式
    if (!Array.isArray(backtestData) || backtestData.length === 0) {
      console.error('回测数据格式无效，应为非空数组')
      return
    }

    // 验证每个数据项的结构
    const isDataValid = backtestData.every(
      (item) => item && Array.isArray(item.data) && item.data.length > 0
    )

    if (!isDataValid) {
      console.error('回测数据项结构无效，每项应包含非空 data 数组')
      return
    }

    const option = {
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: (backtestData[0]?.data || []).map((it) => it.ldate || ''),
      },
      yAxis: {
        type: 'value',
        name: t('portfolioOptimization.backtestReturn'),
        axisLabel: {
          formatter: '{value}%',
        },
      },
      series: backtestData.map((item, index) => ({
        name: item.desc || `Series ${index + 1}`,
        type: 'line',
        data: item.data.map((it) => {
          const yieldValue = it.yield || 0
          return (yieldValue * 100).toFixed(4)
        }),
        smooth: true,
        itemStyle: {
          color: colorConfig[index % colorConfig.length],
        },
      })),
      legend: {
        data: backtestData.map(
          (item) => item.desc || `Series ${backtestData.indexOf(item) + 1}`
        ),
        top: 0,
      },
      tooltip: {
        trigger: 'axis',
        formatter: (params) => {
          let result = `${params[0].name}<br/>`
          params.forEach((param) => {
            result += `${param.seriesName}: ${param.value}%<br/>`
          })
          return result
        },
      },
    }

    console.log('折线图配置:', option)
    chart.setOption(option)

    // Create resize handler that checks if chart is still valid
    const handleResize = () => {
      if (chart && !chart.isDisposed()) {
        chart.resize()
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [backtestData, t])

  // 清理图表实例
  useEffect(() => {
    return () => {
      if (barChartInstanceRef.current) {
        barChartInstanceRef.current.dispose()
        barChartInstanceRef.current = null
      }
      if (lineChartInstanceRef.current) {
        lineChartInstanceRef.current.dispose()
        lineChartInstanceRef.current = null
      }
    }
  }, [])

  return (
    <div className="result-display">
      <Row gutter={16}>
        {/* 优化投资组合权重 */}
        <Col xs={24} lg={12}>
          <div className="chart-container">
            <div className="chart-header">
              <div className="chart-title">
                {t('portfolioOptimization.optimizedPortfolioWeights')}
              </div>
              <Select
                value={chartType}
                onChange={setChartType}
                options={chartTypeOptions}
                style={{ width: 180 }}
                size="small"
              />
            </div>
            <div className="chart-content" ref={barChartRef} />
          </div>
        </Col>
        {/* 回测收益对比 */}
        <Col xs={24} lg={12}>
          <div className="chart-container">
            <div className="chart-header">
              <div className="chart-title">
                {t('portfolioOptimization.backtestReturnComparison')}
              </div>
              <div className="chart-controls">
                <span style={{ marginRight: 8 }}>
                  {t('portfolioOptimization.backtestDuration')}
                </span>
                <Select
                  value={backDays}
                  onChange={setBackDays}
                  options={backDaysOptions}
                  style={{ width: 100 }}
                  size="small"
                />
              </div>
            </div>
            <div className="chart-content" ref={lineChartRef}>
              {backtestLoading && (
                <div className="loading-overlay">
                  <Spin />
                </div>
              )}
            </div>
          </div>
        </Col>
      </Row>

      {/* 量子电路图展示区域 */}
      <div className="quantum-circuit-section" style={{ marginTop: 24 }}>
        <Title level={5}>
          <FundProjectionScreenOutlined style={{ marginRight: 8 }} />
          {t('portfolioOptimization.quantumCircuit') || '量子电路图'}
        </Title>
        <Card
          className="quantum-circuit-card"
          bordered
          style={{
            minHeight: 300,
            // background: '#fafafa',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* 量子电路图渲染区域 - 预留位置 */}
          <div
            id="quantum-circuit-container"
            style={{
              width: '100%',
              minHeight: 280,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {circuitDatas && circuitDatas.circuitGates ? (
              <Circuit
                circuitGates={circuitDatas.circuitGates}
                lineNumber={circuitDatas?.numQubits || 4}
                previewMode={true}
              />
            ) : (
              <Text type="secondary">
                {t('portfolioOptimization.circuitPlaceholder') ||
                  '量子电路图将在此处显示'}
              </Text>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
