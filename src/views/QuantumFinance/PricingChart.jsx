import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import { useTranslation } from 'react-i18next'
import './PricingChart.less'

const PricingChart = ({ pricingResults, title, showTitle = true }) => {
  const { t } = useTranslation()
  const chartRef = useRef(null)
  const chartInstance = useRef(null)

  useEffect(() => {
    console.log('PricingChart - pricingResults:', pricingResults)
    console.log('PricingChart - chartRef.current:', chartRef.current)

    if (!chartRef.current || !pricingResults || pricingResults.length === 0) {
      console.log('PricingChart - 条件不满足，不渲染图表')
      return
    }

    console.log('PricingChart - 开始渲染图表')

    // 使用 ResizeObserver 监听容器尺寸变化，确保容器有尺寸后再初始化
    const initChart = () => {
      if (!chartRef.current) {
        return
      }

      // 检查容器尺寸
      const containerWidth = chartRef.current.offsetWidth
      const containerHeight = chartRef.current.offsetHeight
      console.log('PricingChart - 容器尺寸:', {
        width: containerWidth,
        height: containerHeight,
      })

      // 如果容器尺寸为0，等待下次检查
      if (containerWidth === 0 || containerHeight === 0) {
        console.log('PricingChart - 容器尺寸为0，等待尺寸计算完成')
        return false
      }

      return true
    }

    let resizeObserver = null

    // 使用 setTimeout 确保 DOM 完全渲染
    const timer = setTimeout(() => {
      if (!initChart()) {
        // 如果初次检查尺寸为0，使用 ResizeObserver 等待
        resizeObserver = new ResizeObserver((entries) => {
          for (const entry of entries) {
            if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
              console.log(
                'PricingChart - ResizeObserver 检测到尺寸:',
                entry.contentRect
              )
              renderChart()
              resizeObserver?.disconnect()
            }
          }
        })
        if (chartRef.current) {
          resizeObserver.observe(chartRef.current)
        }
        return
      }
      renderChart()
    }, 50)

    const renderChart = () => {
      if (!chartRef.current) {
        return
      }

      // 初始化图表
      if (!chartInstance.current) {
        chartInstance.current = echarts.init(chartRef.current)
        console.log('PricingChart - 图表实例已初始化')
      }

      // 准备数据 - 处理算法名称
      const methods = pricingResults.map((item) => {
        // 如果method已经是描述性文字（如"QMC算法"），直接使用
        if (item.method && item.method.includes('算法')) {
          return item.method
        }

        // 否则进行映射
        const methodMap = {
          BSM: t('optionPricing.algorithmBSM') || 'BSM算法',
          CMC: t('optionPricing.algorithmCMC') || 'CMC算法',
          QMC: t('optionPricing.algorithmQMC') || 'QMC算法',
          QAE: t('optionPricing.algorithmQAE') || 'QAE算法',
          4: t('optionPricing.algorithmBSM') || 'BSM算法',
          2: t('optionPricing.algorithmCMC') || 'CMC算法',
          3: t('optionPricing.algorithmQMC') || 'QMC算法',
          1: t('optionPricing.algorithmQAE') || 'QAE算法',
        }
        return methodMap[item.method] || item.method || '未知算法'
      })

      const prices = pricingResults.map((item) => item.price ?? 0)

      // 为每个算法定义不同的颜色 - 使用现代专业配色
      const algorithmColors = {
        BSM算法: ['#667eea', '#764ba2'], // 优雅紫蓝渐变
        BSM: ['#667eea', '#764ba2'],
        4: ['#667eea', '#764ba2'],
        CMC算法: ['#f093fb', '#f5576c'], // 活力粉红渐变
        CMC: ['#f093fb', '#f5576c'],
        2: ['#f093fb', '#f5576c'],
        QMC算法: ['#4facfe', '#00f2fe'], // 科技蓝青渐变
        QMC: ['#4facfe', '#00f2fe'],
        3: ['#4facfe', '#00f2fe'],
      }

      // 为每个数据点设置颜色
      const pricesWithColors = prices.map((price, index) => {
        const method = pricingResults[index].method
        const methodName = methods[index]

        // 尝试匹配颜色
        let colors = algorithmColors[method] || algorithmColors[methodName]

        // 如果没有匹配到，使用默认颜色
        if (!colors) {
          const defaultColors = [
            ['#667eea', '#764ba2'], // 优雅紫蓝
            ['#f093fb', '#f5576c'], // 活力粉红
            ['#4facfe', '#00f2fe'], // 科技蓝青
            ['#43e97b', '#38f9d7'], // 清新绿青
            ['#fa709a', '#fee140'], // 温暖橙粉
            ['#30cfd0', '#330867'], // 深邃蓝紫
          ]
          colors = defaultColors[index % defaultColors.length]
        }

        return {
          value: price,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: colors[0] },
              { offset: 1, color: colors[1] },
            ]),
            shadowBlur: 4,
            shadowColor: 'rgba(0, 0, 0, 0.1)',
          },
        }
      })

      console.log('PricingChart - methods:', methods)
      console.log('PricingChart - prices:', prices)
      console.log('PricingChart - pricesWithColors:', pricesWithColors)

      // 配置图表选项
      const option = {
        title: showTitle
          ? {
              text: title || '期权定价结果对比',
              left: 'center',
              textStyle: {
                fontSize: 16,
                fontWeight: 600,
                color: '#2c3e50',
              },
            }
          : undefined,
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow',
          },
          formatter: (params) => {
            let result = `<div style="font-weight: 600; margin-bottom: 8px;">${params[0].axisValue}</div>`
            params.forEach((param) => {
              const value =
                typeof param.value === 'object'
                  ? param.value.value
                  : param.value
              // 确保 value 是数字且不是 undefined
              const displayValue =
                typeof value === 'number' && !isNaN(value)
                  ? value.toFixed(4)
                  : value ?? 'N/A'
              result += `${param.marker} ${param.seriesName}: ${displayValue}<br/>`
            })
            return result
          },
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          top: showTitle ? '50px' : '20px',
          containLabel: true,
        },
        xAxis: {
          type: 'category',
          data: methods,
          axisLabel: {
            interval: 0,
            rotate: methods.length > 2 ? 15 : 0,
            fontSize: 11,
          },
        },
        yAxis: {
          type: 'value',
          name: '期权价格',
          axisLabel: {
            formatter: '{value}',
            fontSize: 11,
          },
          splitLine: {
            lineStyle: {
              type: 'dashed',
            },
          },
        },
        series: [
          {
            name: '期权价格',
            type: 'bar',
            data: pricesWithColors,
            barWidth: '50%',
            itemStyle: {
              borderRadius: [4, 4, 0, 0],
            },
            label: {
              show: true,
              position: 'top',
              formatter: (params) => {
                const value =
                  typeof params.value === 'object'
                    ? params.value.value
                    : params.value
                // 确保 value 是数字且不是 undefined
                return typeof value === 'number' && !isNaN(value)
                  ? value.toFixed(4)
                  : value ?? 'N/A'
              },
              fontSize: 11,
              fontWeight: 600,
            },
            emphasis: {
              itemStyle: {
                shadowBlur: 20,
                shadowColor: 'rgba(0, 0, 0, 0.4)',
                borderWidth: 2,
                borderColor: '#fff',
              },
              scale: true,
            },
          },
        ],
      }

      chartInstance.current.setOption(option, { notMerge: true })
      console.log('PricingChart - 图表配置已设置')
      console.log('PricingChart - 图表DOM:', chartInstance.current.getDom())

      // 强制调用一次 resize 确保图表正确渲染
      setTimeout(() => {
        chartInstance.current?.resize()
        console.log('PricingChart - 图表已 resize')
      }, 100)
    }

    // 响应式调整
    const handleResize = () => {
      chartInstance.current?.resize()
    }
    window.addEventListener('resize', handleResize)

    return () => {
      clearTimeout(timer)
      resizeObserver?.disconnect()
      window.removeEventListener('resize', handleResize)
    }
  }, [pricingResults, t])

  // 清理图表实例
  useEffect(() => {
    return () => {
      chartInstance.current?.dispose()
    }
  }, [])

  if (!pricingResults || pricingResults.length === 0) {
    return (
      <div className="pricing-chart-container">
        <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
          暂无数据
        </div>
      </div>
    )
  }

  return (
    <div className="pricing-chart-container">
      <div
        ref={chartRef}
        className="pricing-chart"
        style={{ width: '100%', height: '280px' }}
      />
    </div>
  )
}

export default PricingChart
