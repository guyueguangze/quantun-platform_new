import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import './QuantumResultChart.less'

const QuantumResultChart = ({ runResult }) => {
  const chartRef = useRef(null)
  const chartInstance = useRef(null)

  useEffect(() => {
    if (!chartRef.current || !runResult || !runResult.counts) {
      return
    }

    // 初始化图表实例（只在第一次时初始化）
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current)
    }

    // 准备数据
    const states = Object.keys(runResult.counts).sort()
    const counts = states.map((state) => runResult.counts[state])
    const probabilities = states.map(
      (state) => runResult.probabilities[state] || 0
    )

    // 配置图表选项
    const option = {
      title: {
        text: '测量结果分布',
        left: 'center',
        textStyle: {
          fontSize: 14,
          fontWeight: 600,
          color: '#333',
        },
      },
      tooltip: {
        trigger: 'axis',
        formatter: (params) => {
          const stateIndex = params[0].dataIndex
          const state = states[stateIndex]
          const count = counts[stateIndex]
          const probability = probabilities[stateIndex]
          const percentage = (probability * 100).toFixed(2)

          return `量子态: |${state}⟩<br/>测量次数: ${count}<br/>概率: ${probability.toFixed(
            4
          )} (${percentage}%)`
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '50px',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: states.map((state) => `|${state}⟩`),
        axisLabel: {
          interval: 0,
          rotate: states.length > 8 ? 45 : 0,
          fontSize: 12,
        },
      },
      yAxis: {
        type: 'value',
        name: '测量次数',
        axisLabel: {
          formatter: '{value}',
        },
        splitLine: {
          lineStyle: {
            type: 'dashed',
          },
        },
      },
      series: [
        {
          name: '测量次数',
          type: 'bar',
          data: counts,
          barWidth: '50%',
        },
      ],
    }

    chartInstance.current.setOption(option, true)

    // 响应式调整
    const handleResize = () => {
      chartInstance.current?.resize()
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [runResult])

  // 只在组件卸载时销毁实例
  useEffect(() => {
    return () => {
      if (chartInstance.current) {
        chartInstance.current.dispose()
        chartInstance.current = null
      }
    }
  }, [])

  if (!runResult || !runResult.counts) {
    return (
      <div className="quantum-result-chart-container">
        <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
          暂无数据
        </div>
      </div>
    )
  }

  return (
    <div className="quantum-result-chart-container">
      <div
        ref={chartRef}
        className="quantum-result-chart"
        style={{ width: '100%', height: '300px' }}
      />
    </div>
  )
}

export default QuantumResultChart
