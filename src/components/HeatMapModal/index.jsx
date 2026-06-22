import { Modal } from 'antd'
import EChartsReact from '../EChartsReact'
import { useTranslation } from 'react-i18next'

export default function HeatMapModal({ open, onClose, option }) {
  const { t } = useTranslation()

  // 增强的配置项（添加交互功能）
  const enhancedOption = option
    ? {
        ...option,
        series: [
          {
            ...option.series[0],
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowColor: 'rgba(0, 0, 0, 0.5)',
              },
            },
          },
        ],
        tooltip: {
          trigger: 'item',
          formatter: (params) => {
            return params.marker + params.value[2]
          },
        },
        grid: {
          top: 0,
          left: 0,
          right: 30,
          bottom: 30,
          containLabel: false,
        },
        dataZoom: [
          {
            type: 'inside',
            xAxisIndex: [0, 1],
            yAxisIndex: [0, 1],
            disabled: false,
            start: 0,
            end: 100,
          },
          {
            start: 0,
            end: 100,
            show: true,
            handleSize: '100%',
            bottom: 6,
            height: 12,
            type: 'slider',
            textStyle: false,
            handleIcon:
              'image://data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAeCAYAAAA7MK6iAAAACXBIWXMAAAsTAAALEwEAmpwYAAAFyWlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNi4wLWMwMDYgNzkuZGFiYWNiYiwgMjAyMS8wNC8xNC0wMDozOTo0NCAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RFdnQ9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZUV2ZW50IyIgeG1sbnM6ZGM9Imh0dHA6Ly9wdXJsLm9yZy9kYy9lbGVtZW50cy8xLjEvIiB4bWxuczpwaG90b3Nob3A9Imh0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8iIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIDIyLjQgKFdpbmRvd3MpIiB4bXA6Q3JlYXRlRGF0ZT0iMjAyMS0wOS0yMlQyMToxMzoyMiswODowMCIgeG1wOk1ldGFkYXRhRGF0ZT0iMjAyMS0wOS0yMlQyMToxMzoyMiswODowMCIgeG1wOk1vZGlmeURhdGU9IjIwMjEtMDktMjJUMjE6MTM6MjIrMDg6MDAiIHhtcE1NOkluc3RhbmNlSUQ9InhtcC5paWQ6YjEzYTBiZGQtN2JmZi1kNDQ5LTkwMTEtNzc1NWEzZjI2NjMzIiB4bXBNTTpEb2N1bWVudElEPSJhZG9iZTpkb2NpZDpwaG90b3Nob3A6YjcwNDk1N2QtMjA3YS0wMDQ4LWJlYWEtMmY4NjdkOWI2ZTAzIiB4bXBNTTpPcmlnaW5hbERvY3VtZW50SUQ9InhtcC5kaWQ6MjEyOTJhM2EtYmJlZi0zZjQzLThmNzMtZGI2ZTAyMzY1YTgzIiBkYzpmb3JtYXQ9ImltYWdlL3BuZyIgcGhvdG9zaG9wOkNvbG9yTW9kZT0iMyI+IDx4bXBNTTpIaXN0b3J5PiA8cmRmOlNlcT4gPHJkZjpsaSBzdEV2dDphY3Rpb249ImNyZWF0ZWQiIHN0RXZ0Omluc3RhbmNlSUQ9InhtcC5paWQ6MjEyOTJhM2EtYmJlZi0zZjQzLThmNzMtZGI2ZTAyMzY1YTgzIiBzdEV2dDp3aGVuPSIyMDIxLTA5LTIyVDIxOjEzOjIyKzA4OjAwIiBzdEV2dDpzb2Z0d2FyZUFnZW50PSJBZG9iZSBQaG90b3Nob3AgMjIuNCAoV2luZG93cykiLz4gPHJkZjpsaSBzdEV2dDphY3Rpb249InNhdmVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOmIxM2EwYmRkLTdiZmYtZDQ0OS05MDExLTc3NTVhM2YyNjYzMyIgc3RFdnQ6d2hlbj0iMjAyMS0wOS0yMlQyMToxMzoyMiswODowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIDIyLjQgKFdpbmRvd3MpIiBzdEV2dDpjaGFuZ2VkPSIvIi8+IDwvcmRmOlNlcT4gPC94bXBNTTpIaXN0b3J5PiA8L3JkZjpEZXNjcmlwdGlvbj4gPC9yZGY6UkRGPiA8L3g6eG1wbWV0YT4gPD94cGFja2V0IGVuZD0iciI/Ps722KkAAABmSURBVEiJY/z//z/DQACmAbF1RFrMQqzCs2fPEpUYjI2NGalqMTGGEus4BoaRGMdkWYwcpKQEL8UWUwOMWjxq8ajFoxaPWjxMLUZuEBDb4qCKxdQAg7+xx8BAfqWPDTCO9iSGvcUANHcZoWxni7gAAAAASUVORK5CYII=',
          },
          {
            start: 0,
            end: 100,
            show: true,
            orient: 'vertical',
            handleSize: '150%',
            right: 6,
            width: 12,
            type: 'slider',
            textStyle: false,
            handleIcon:
              'image://data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAeCAYAAAA7MK6iAAAACXBIWXMAAAsTAAALEwEAmpwYAAAFyWlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNi4wLWMwMDYgNzkuZGFiYWNiYiwgMjAyMS8wNC8xNC0wMDozOTo0NCAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RFdnQ9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZUV2ZW50IyIgeG1sbnM6ZGM9Imh0dHA6Ly9wdXJsLm9yZy9kYy9lbGVtZW50cy8xLjEvIiB4bWxuczpwaG90b3Nob3A9Imh0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8iIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIDIyLjQgKFdpbmRvd3MpIiB4bXA6Q3JlYXRlRGF0ZT0iMjAyMS0wOS0yMlQyMToxMzoyMiswODowMCIgeG1wOk1ldGFkYXRhRGF0ZT0iMjAyMS0wOS0yMlQyMToxMzoyMiswODowMCIgeG1wOk1vZGlmeURhdGU9IjIwMjEtMDktMjJUMjE6MTM6MjIrMDg6MDAiIHhtcE1NOkluc3RhbmNlSUQ9InhtcC5paWQ6YjEzYTBiZGQtN2JmZi1kNDQ5LTkwMTEtNzc1NWEzZjI2NjMzIiB4bXBNTTpEb2N1bWVudElEPSJhZG9iZTpkb2NpZDpwaG90b3Nob3A6YjcwNDk1N2QtMjA3YS0wMDQ4LWJlYWEtMmY4NjdkOWI2ZTAzIiB4bXBNTTpPcmlnaW5hbERvY3VtZW50SUQ9InhtcC5kaWQ6MjEyOTJhM2EtYmJlZi0zZjQzLThmNzMtZGI2ZTAyMzY1YTgzIiBkYzpmb3JtYXQ9ImltYWdlL3BuZyIgcGhvdG9zaG9wOkNvbG9yTW9kZT0iMyI+IDx4bXBNTTpIaXN0b3J5PiA8cmRmOlNlcT4gPHJkZjpsaSBzdEV2dDphY3Rpb249ImNyZWF0ZWQiIHN0RXZ0Omluc3RhbmNlSUQ9InhtcC5paWQ6MjEyOTJhM2EtYmJlZi0zZjQzLThmNzMtZGI2ZTAyMzY1YTgzIiBzdEV2dDp3aGVuPSIyMDIxLTA5LTIyVDIxOjEzOjIyKzA4OjAwIiBzdEV2dDpzb2Z0d2FyZUFnZW50PSJBZG9iZSBQaG90b3Nob3AgMjIuNCAoV2luZG93cykiLz4gPHJkZjpsaSBzdEV2dDphY3Rpb249InNhdmVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOmIxM2EwYmRkLTdiZmYtZDQ0OS05MDExLTc3NTVhM2YyNjYzMyIgc3RFdnQ6d2hlbj0iMjAyMS0wOS0yMlQyMToxMzoyMiswODowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIDIyLjQgKFdpbmRvd3MpIiBzdEV2dDpjaGFuZ2VkPSIvIi8+IDwvcmRmOlNlcT4gPC94bXBNTTpIaXN0b3J5PiA8L3JkZjpEZXNjcmlwdGlvbj4gPC9yZGY6UkRGPiA8L3g6eG1wbWV0YT4gPD94cGFja2V0IGVuZD0iciI/Ps722KkAAABmSURBVEiJY/z//z/DQACmAbF1RFrMQqzCs2fPEpUYjI2NGalqMTGGEus4BoaRGMdkWYwcpKQEL8UWUwOMWjxq8ajFoxaPWjxMLUZuEBDb4qCKxdQAg7+xx8BAfqWPDTCO9iSGvcUANHcZoWxni7gAAAAASUVORK5CYII=',
          },
        ],
      }
    : null

  return (
    <Modal
      title=""
      open={open}
      onCancel={onClose}
      footer={null}
      width={950}
      style={{ top: 20 }}
    >
      <div style={{ width: '900px', height: '500px' }}>
        {enhancedOption && <EChartsReact option={enhancedOption} />}
      </div>
    </Modal>
  )
}
