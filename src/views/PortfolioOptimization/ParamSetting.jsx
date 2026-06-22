import { useRef, useState } from 'react'
import {
  Form,
  InputNumber,
  Button,
  Space,
  Card,
  Slider,
  message,
  Drawer,
  Tooltip,
  Row,
  Col,
} from 'antd'
import { SaveOutlined, FileTextOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import ParamTemplate from './ParamTemplate'
import './ParamSetting.less'

export default function ParamSetting({ params, onParamsChange }) {
  const { t } = useTranslation()
  const [messageApi, messageContextHolder] = message.useMessage()
  const templateRef = useRef(null)
  const [savingTemplate, setSavingTemplate] = useState(false)
  const [templateDrawerVisible, setTemplateDrawerVisible] = useState(false)

  const handleChange = (field, value) => {
    onParamsChange({
      ...params,
      [field]: value,
    })
  }

  // 参数配置（类似旧版本的 configParams）
  const paramConfig = [
    {
      id: 'phaseQubitsNumber',
      name: 'phaseQubitsNumber',
      label: t('portfolioOptimization.phaseQubitsNumber'),
      min: 1,
      max: 20,
      step: 1,
      precision: 0,
      initValue: 1,
    },
    {
      id: 'epsi',
      name: 'epsi',
      label: t('portfolioOptimization.epsi'),
      min: 0.0001,
      max: 0.1,
      step: 0.0001,
      precision: 4,
      initValue: 0.0001,
    },
  ]

  // 重置参数
  const handleReset = () => {
    const resetData = {}
    paramConfig.forEach((item) => {
      resetData[item.id] = item.initValue
    })
    onParamsChange(resetData)
    messageApi.open({
      type: 'success',
      content: t('common.reset'),
    })
  }

  // 保存模板
  const handleSaveTemplate = () => {
    if (templateRef.current) {
      templateRef.current.saveTemplate(params)
    }
  }

  // 应用模板
  const handleApplyTemplate = (data) => {
    onParamsChange(data)
    setTemplateDrawerVisible(false)
    messageApi.open({
      type: 'success',
      content: t('optionPricing.templateApplied'),
    })
  }

  // 模板列配置
  const templateColumns = paramConfig.map((item) => ({
    title: item.label,
    key: item.id,
    minWidth: item.minWidth || 120,
    ellipsis: true,
  }))

  return (
    <div className="param-setting-section">
      {messageContextHolder}
      <Card size="small" style={{ backgroundColor: '#f9fafb', minHeight: 180 }}>
        <Form layout="vertical" className="param-form">
          <Row gutter={12}>
            {paramConfig.map((config) => (
              <Col span={12} key={config.id}>
                <div style={{ marginBottom: 8 }}>
                  <Form.Item
                    label={
                      <span style={{ fontWeight: 600, fontSize: 13 }}>
                        {config.label}
                      </span>
                    }
                    style={{ marginBottom: 6 }}
                  >
                    <InputNumber
                      value={params[config.id]}
                      onChange={(value) => handleChange(config.id, value)}
                      min={config.min}
                      max={config.max}
                      step={config.step}
                      precision={config.precision}
                      style={{ width: '100%' }}
                      size="small"
                      controls={{ position: 'right' }}
                    />
                  </Form.Item>
                  <Slider
                    value={params[config.id]}
                    onChange={(value) => handleChange(config.id, value)}
                    min={config.min}
                    max={config.max}
                    step={config.step}
                  />
                </div>
              </Col>
            ))}
          </Row>
        </Form>

        <div className="action-area" style={{ marginTop: 8 }}>
          <Space>
            <Button onClick={handleReset}>{t('common.reset')}</Button>
            <Tooltip title={t('optionPricing.saveTemplate')}>
              <Button
                type="default"
                icon={<SaveOutlined />}
                onClick={handleSaveTemplate}
                loading={savingTemplate}
                disabled={savingTemplate}
              >
                {t('optionPricing.save')}
              </Button>
            </Tooltip>
            <Tooltip title={t('optionPricing.templateManagement')}>
              <Button
                type="default"
                icon={<FileTextOutlined />}
                onClick={() => setTemplateDrawerVisible(true)}
              >
                {t('optionPricing.loadTemplate')}
              </Button>
            </Tooltip>
          </Space>
        </div>
      </Card>

      {/* 模板管理抽屉 */}
      <Drawer
        title={
          <Space>
            <FileTextOutlined />
            <span>{t('optionPricing.templateManagement')}</span>
          </Space>
        }
        placement="right"
        width={720}
        onClose={() => setTemplateDrawerVisible(false)}
        open={templateDrawerVisible}
        forceRender
      >
        <ParamTemplate
          ref={templateRef}
          type={12}
          columns={templateColumns}
          onApply={handleApplyTemplate}
          onSaving={setSavingTemplate}
        />
      </Drawer>
    </div>
  )
}
