import { Form, InputNumber, Tooltip, Typography, Upload, Button } from 'antd'
import { InfoCircleOutlined, UploadOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { useRef, useEffect, useState, useCallback } from 'react'
import { HeatMap, HeatMapModal } from '@/components'
import './index.less'

const { Text } = Typography

// 简单的 debounce 实现
function debounce(func, wait) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

export default function ParamsForm({ params, onChange }) {
  const { t } = useTranslation()
  const heatMapRef = useRef(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalOption, setModalOption] = useState(null)

  // 生成随机矩阵数据并绘制热力图
  const generateAndPaintHeatMap = useCallback((rows, columns) => {
    if (heatMapRef.current && rows > 0 && columns > 0) {
      const randomData = heatMapRef.current.paintChart({
        N: rows,
        M: columns,
      })
      return randomData
    }
    return []
  }, [])

  // 防抖处理参数变化
  const debouncedChange = useRef(
    debounce((field, value, currentParams) => {
      const newRows = field === 'rows' ? value : currentParams.rows
      const newColumns = field === 'columns' ? value : currentParams.columns
      const randomData = generateAndPaintHeatMap(newRows, newColumns)
      onChange({
        ...currentParams,
        [field]: value,
        data: randomData || [],
      })
    }, 300)
  ).current

  const handleChange = (field, value) => {
    // 立即更新显示值
    onChange({ ...params, [field]: value })
    // 防抖更新数据
    debouncedChange(field, value, params)
  }

  const handleShowDetail = (option) => {
    setModalOption(option)
    setModalOpen(true)
  }

  // 初始化时绘制热力图
  useEffect(() => {
    // 使用 setTimeout 确保 ref 已经准备好
    const timer = setTimeout(() => {
      if (params.rows > 0 && params.columns > 0 && heatMapRef.current) {
        const randomData = generateAndPaintHeatMap(params.rows, params.columns)
        if (randomData && randomData.length > 0) {
          onChange({ ...params, data: randomData })
        }
      }
    }, 100)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // 只在组件挂载时执行一次

  // 当 params 变化且 data 为空时，重新生成热力图（例如应用模板时）
  useEffect(() => {
    if (
      params.rows > 0 &&
      params.columns > 0 &&
      (!params.data || params.data.length === 0) &&
      heatMapRef.current
    ) {
      const timer = setTimeout(() => {
        const randomData = generateAndPaintHeatMap(params.rows, params.columns)
        if (randomData && randomData.length > 0) {
          onChange({ ...params, data: randomData })
        }
      }, 100)

      return () => clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.rows, params.columns]) // 监听 rows 和 columns 变化

  const handleFileUpload = (info) => {
    const { file } = info
    if (file.status === 'done' || file.status === 'uploading') {
      // 这里可以处理文件上传逻辑
      // 实际项目中需要解析CSV/Excel文件并转换为矩阵数据
    }
  }

  return (
    <div className="params-form-container">
      <Form layout="vertical">
        {/* 行数 */}
        <Form.Item
          label={
            <span>
              {t('dimensionalityReduction.rows')}
              <Tooltip title={t('dimensionalityReduction.rowsTip')}>
                <InfoCircleOutlined
                  style={{ marginLeft: 4, color: '#8c8c8c' }}
                />
              </Tooltip>
            </span>
          }
          className="param-item"
        >
          <InputNumber
            min={1}
            max={100}
            value={params.rows}
            onChange={(value) => handleChange('rows', value)}
            placeholder={t('dimensionalityReduction.rowsPlaceholder')}
            style={{ width: '100%' }}
          />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {t('dimensionalityReduction.rangeLabel')}: 1-100
          </Text>
        </Form.Item>

        {/* 列数 */}
        <Form.Item
          label={
            <span>
              {t('dimensionalityReduction.columns')}
              <Tooltip title={t('dimensionalityReduction.columnsTip')}>
                <InfoCircleOutlined
                  style={{ marginLeft: 4, color: '#8c8c8c' }}
                />
              </Tooltip>
            </span>
          }
          className="param-item"
        >
          <InputNumber
            min={1}
            max={64}
            value={params.columns}
            onChange={(value) => handleChange('columns', value)}
            placeholder={t('dimensionalityReduction.columnsPlaceholder')}
            style={{ width: '100%' }}
          />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {t('dimensionalityReduction.rangeLabel')}: 1-64
          </Text>
        </Form.Item>

        {/* 热力图预览 */}
        <Form.Item
          label={
            <span>
              {t('dimensionalityReduction.matrixPreview')}
              <Tooltip title={t('dimensionalityReduction.clickToViewDetail')}>
                <InfoCircleOutlined
                  style={{ marginLeft: 4, color: '#8c8c8c' }}
                />
              </Tooltip>
            </span>
          }
        >
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <HeatMap ref={heatMapRef} onShowDetail={handleShowDetail} />
          </div>
        </Form.Item>
      </Form>

      <HeatMapModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        option={modalOption}
      />
    </div>
  )
}
