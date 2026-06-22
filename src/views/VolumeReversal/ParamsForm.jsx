import { InputNumber, Tooltip, Space, Button, Modal, message, Form } from 'antd'
import { InfoCircleOutlined, DeleteOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import './ParamsForm.less'

export default function ParamsForm({ params, onChange }) {
  const { t } = useTranslation()
  const [messageApi, messageContextHolder] = message.useMessage()

  const handleAddNumber = () => {
    if (params.arrayData.length < 12) {
      const newArray = [...params.arrayData, 0]
      onChange({
        ...params,
        arrayData: newArray,
        tradingVolume: Math.min(params.tradingVolume, newArray.length),
      })
      messageApi.open({
        type: 'success',
        content: t('volumeReversal.number_added'),
      })
    }
  }

  const handleRemoveNumber = (index) => {
    const newArray = params.arrayData.filter((_, i) => i !== index)
    if (newArray.length < 2) {
      messageApi.open({
        type: 'error',
        content: t('volumeReversal.array_min_length_2'),
      })
      return
    }
    onChange({
      ...params,
      arrayData: newArray,
      tradingVolume: Math.min(params.tradingVolume, newArray.length),
    })
  }

  const handleClearArray = () => {
    Modal.confirm({
      title: t('volumeReversal.confirm'),
      content: t('volumeReversal.confirm_clear_array'),
      onOk() {
        const defaultArray = [12, 34, 43, -25, 33, -9, -43, -12]
        onChange({
          ...params,
          arrayData: defaultArray,
          tradingVolume: 2,
        })
      },
    })
  }

  return (
    <div className="params-form-container">
      {messageContextHolder}
      <Form layout="vertical">
        {/* 数组数据输入 */}
        <Form.Item
          label={
            <Space>
              <span>{t('busi.volumeReversalData')}</span>
              <Tooltip title={t('volumeReversal.arrayInputTip')}>
                <InfoCircleOutlined style={{ color: '#8c8c8c' }} />
              </Tooltip>
            </Space>
          }
          className="param-item"
        >
          <div className="array-input-group">
            {params.arrayData.map((num, index) => (
              <div key={index} className="number-item">
                <InputNumber
                  min={-1000}
                  max={1000}
                  value={num}
                  onChange={(value) => {
                    const newArray = [...params.arrayData]
                    newArray[index] = value
                    onChange({
                      ...params,
                      arrayData: newArray,
                    })
                  }}
                  style={{ width: '100%' }}
                />
                {params.arrayData.length > 2 && (
                  <div
                    className="del-icon"
                    onClick={() => handleRemoveNumber(index)}
                    title={t('volumeReversal.delete')}
                  >
                    <DeleteOutlined />
                  </div>
                )}
              </div>
            ))}
            {params.arrayData.length < 12 && (
              <div
                className="add-item"
                onClick={handleAddNumber}
                title={t('volumeReversal.addNumber')}
              >
                +
              </div>
            )}
          </div>
          <div className="array-actions">
            <Button
              type="primary"
              size="small"
              onClick={handleClearArray}
              danger
            >
              {t('volumeReversal.reset')}
            </Button>
          </div>
        </Form.Item>

        {/* 交易数量 */}
        <Form.Item
          label={
            <Space>
              <span>{t('busi.volumeReversalN')}</span>
              <Tooltip title={t('volumeReversal.tradingVolumeTip')}>
                <InfoCircleOutlined style={{ color: '#8c8c8c' }} />
              </Tooltip>
            </Space>
          }
          className="param-item"
        >
          <InputNumber
            min={2}
            max={params.arrayData.length}
            value={params.tradingVolume}
            onChange={(value) => {
              onChange({
                ...params,
                tradingVolume: value,
              })
            }}
            style={{ width: '100%' }}
            placeholder={t('volumeReversal.tradingVolumePlaceholder')}
          />
          <div className="param-hint">
            {t('volumeReversal.rangeLabel')}: 2 - {params.arrayData.length}
          </div>
        </Form.Item>

        {/* 风险度量值 */}
        <Form.Item
          label={
            <Space>
              <span>{t('busi.volumeReversalRisk')}</span>
              <Tooltip title={t('volumeReversal.riskMeasurementTip')}>
                <InfoCircleOutlined style={{ color: '#8c8c8c' }} />
              </Tooltip>
            </Space>
          }
          className="param-item"
        >
          <InputNumber
            min={0}
            max={1}
            step={0.01}
            value={params.riskMeasurementValue}
            onChange={(value) => {
              onChange({
                ...params,
                riskMeasurementValue: value,
              })
            }}
            style={{ width: '100%' }}
            placeholder={t('volumeReversal.riskMeasurementPlaceholder')}
          />
          <div className="param-hint">
            {t('volumeReversal.rangeLabel')}: 0 - 1 ({t('volumeReversal.step')}:
            0.01)
          </div>
        </Form.Item>
      </Form>
    </div>
  )
}
