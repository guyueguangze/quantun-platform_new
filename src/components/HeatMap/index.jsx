import { useState, useImperativeHandle, forwardRef } from 'react'
import EChartsReact from '../EChartsReact'

const HeatMap = forwardRef(({ onShowDetail }, ref) => {
  const [option, setOption] = useState({})

  // 暴露给父组件的方法
  useImperativeHandle(ref, () => ({
    paintChart: ({ N, M, data }) => {
      const isReverse = false
      let NData = []
      let MData = []
      let seriesData = []
      let randomData = []
      let min = Infinity
      let max = -Infinity

      if (data) {
        // 使用传入的真实数据
        const firstData = data?.[0] || []
        NData = new Array(data.length).fill(1).map((_, index) => index + 1)
        MData = new Array(firstData.length).fill(1).map((_, index) => index + 1)
        data.forEach((item, itemIndex) => {
          item.forEach((it, itIndex) => {
            seriesData.push([itIndex, itemIndex, it]) // 第几列第几行数据
            if (min > it) {
              min = it
            }
            if (max < it) {
              max = it
            }
          })
        })
      } else {
        // 生成 N * M 的 -1000 到 1000 的随机数
        NData = new Array(N).fill(1).map((_, index) => index + 1)
        MData = new Array(M).fill(1).map((_, index) => index + 1)
        randomData = NData.map((_, n) => {
          const data = []
          MData.forEach((_, m) => {
            const num = Math.floor(Math.random() * 2000 - 1000)
            data.push(num)
            seriesData.push([m, n, num]) // 第几列第几行数据
            if (min > num) {
              min = num
            }
            if (max < num) {
              max = num
            }
          })
          return data
        })
      }

      if (isReverse) {
        seriesData = seriesData.map((item) => {
          return [item[1], MData.length - item[0] - 1, item[2]]
        })
      }

      const newOption = {
        grid: {
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          containLabel: false,
        },
        xAxis: {
          offset: 0,
          show: false,
          type: 'category',
          data: isReverse ? NData : MData,
          splitArea: {
            show: true,
          },
        },
        yAxis: {
          show: false,
          type: 'category',
          data: isReverse ? MData : NData,
          splitArea: {
            show: true,
          },
        },
        visualMap: {
          min: min === Infinity ? -1000 : min,
          max: max === -Infinity ? 1000 : max,
          show: false,
          inRange: {
            color: ['#4A5EED', '#fff', '#FF4141'],
            symbolSize: [30, 100],
          },
        },
        tooltip: {
          show: false,
        },
        series: [
          {
            type: 'heatmap',
            data: seriesData,
            label: {
              show: false,
            },
            animation: false,
          },
        ],
      }

      // 更新状态触发重新渲染
      setOption(newOption)

      return randomData
    },
  }))

  const handleClick = () => {
    if (onShowDetail && option) {
      onShowDetail(option)
    }
  }

  return (
    <div style={{ width: '100px', height: '100px', cursor: 'pointer' }}>
      <EChartsReact option={option} onClick={handleClick} />
    </div>
  )
})

HeatMap.displayName = 'HeatMap'

export default HeatMap
