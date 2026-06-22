import { useEffect, useRef } from 'react'
import * as echarts from 'echarts/core'
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  VisualMapComponent,
  DataZoomComponent,
} from 'echarts/components'
import { HeatmapChart } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([
  TitleComponent,
  TooltipComponent,
  GridComponent,
  VisualMapComponent,
  DataZoomComponent,
  HeatmapChart,
  CanvasRenderer,
])

export default function EChartsReact({ option, style, onClick }) {
  const chartRef = useRef(null)
  const chartInstanceRef = useRef(null)

  // 初始化图表（只在挂载时执行一次）
  useEffect(() => {
    if (!chartRef.current) return

    // 初始化图表实例
    chartInstanceRef.current = echarts.init(chartRef.current)

    // 响应式处理
    const handleResize = () => {
      if (chartInstanceRef.current && !chartInstanceRef.current.isDisposed()) {
        chartInstanceRef.current.resize()
      }
    }

    window.addEventListener('resize', handleResize)

    // 组件卸载时销毁图表
    return () => {
      window.removeEventListener('resize', handleResize)
      if (chartInstanceRef.current && !chartInstanceRef.current.isDisposed()) {
        chartInstanceRef.current.dispose()
        chartInstanceRef.current = null
      }
    }
  }, [])

  // 更新图表配置
  useEffect(() => {
    if (!chartInstanceRef.current || chartInstanceRef.current.isDisposed())
      return

    if (option && Object.keys(option).length > 0) {
      chartInstanceRef.current.setOption(option, true)
    }
  }, [option])

  // 更新点击事件
  useEffect(() => {
    if (!chartInstanceRef.current || chartInstanceRef.current.isDisposed())
      return

    if (onClick) {
      chartInstanceRef.current.off('click')
      chartInstanceRef.current.on('click', onClick)
    }

    return () => {
      if (chartInstanceRef.current && !chartInstanceRef.current.isDisposed()) {
        chartInstanceRef.current.off('click')
      }
    }
  }, [onClick])

  return (
    <div ref={chartRef} style={{ width: '100%', height: '100%', ...style }} />
  )
}
