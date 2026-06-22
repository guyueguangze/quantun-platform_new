import { useRef, useState, useEffect } from 'react'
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
  Typography
} from 'antd'
import { SaveOutlined, FileTextOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import ParamTemplate from './ParamTemplate'
import './ParamSetting.less'

const { Text } = Typography

export default function ParamSetting({ params, onParamsChange, resultExtractionScheme }) {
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

  // Generate param config based on scheme
  const getParamConfig = () => {
    // Common params
    const commonParams = [
      {
        id: 'integrationIntervalQubits',
        name: 'integrationIntervalQubits',
        label: t('riskAttribution.integrationIntervalQubits') || '积分区间量子比特数',
        min: 1,
        max: 20,
        step: 1,
        precision: 0,
        initValue: 4,
      }
    ]

    let schemeParams = []
    
    if (resultExtractionScheme === 'F-QAE') {
      schemeParams = [
        {
          id: 'delta',
          name: 'delta',
          label: 'Delta',
          min: 0.0001,
          max: 1,
          step: 0.0001,
          precision: 4,
          initValue: 0.01,
        },
        {
          id: 'maxiter',
          name: 'maxiter',
          label: 'Max Iter',
          min: 1,
          max: 1000,
          step: 1,
          precision: 0,
          initValue: 100,
        }
      ]
    } else if (resultExtractionScheme === 'I-QAE') {
      schemeParams = [
        {
          id: 'epsilon',
          name: 'epsilon',
          label: 'Epsilon',
          min: 0.0001,
          max: 0.1,
          step: 0.0001,
          precision: 4,
          initValue: 0.01,
        },
        {
          id: 'alpha',
          name: 'alpha',
          label: 'Alpha',
          min: 0,
          max: 1,
          step: 0.01,
          precision: 2,
          initValue: 0.05,
        }
      ]
    } else if (resultExtractionScheme === 'ML-QAE') {
      schemeParams = [
        {
          id: 'evaluation',
          name: 'evaluation',
          label: 'Evaluation',
          min: 1,
          max: 10000,
          step: 1,
          precision: 0,
          initValue: 100,
        }
      ]
    }

    return [...commonParams, ...schemeParams]
  }

  const paramConfig = getParamConfig()

  // Initialize params when scheme changes if not set
  useEffect(() => {
    const newParams = { ...params }
    let changed = false
    
    paramConfig.forEach(config => {
      if (newParams[config.id] === undefined) {
        newParams[config.id] = config.initValue
        changed = true
      }
    })
    
    if (changed) {
      onParamsChange(newParams)
    }
  }, [resultExtractionScheme])


  // Reset params
  const handleReset = () => {
    const resetData = {}
    paramConfig.forEach((item) => {
      resetData[item.id] = item.initValue
    })
    // Preserve other params not in current config if needed, but for reset usually we just want current visible ones + common
    // But since state is shared, better to only update current keys
    const newParams = { ...params, ...resetData }
    onParamsChange(newParams)
    messageApi.open({
      type: 'success',
      content: t('common.reset'),
    })
  }

  // Save template
  const handleSaveTemplate = () => {
    if (templateRef.current) {
      // We might want to save current scheme as well in the template
      templateRef.current.saveTemplate({
          ...params,
          resultExtractionScheme // Optional: if backend supports saving this
      })
    }
  }

  // Apply template
  const handleApplyTemplate = (data) => {
    // If template contains scheme, we might need to lift that up, but here we just set params
    // Assuming data contains only numbers
    onParamsChange(data)
    setTemplateDrawerVisible(false)
    messageApi.open({
      type: 'success',
      content: t('optionPricing.templateApplied'),
    })
  }

  // Template columns
  const templateColumns = paramConfig.map((item) => ({
    title: item.label,
    key: item.id,
    minWidth: item.minWidth || 120,
    ellipsis: true,
  }))

  const commonParamsList = paramConfig.filter(p => p.id === 'integrationIntervalQubits')
  const schemeParamsList = paramConfig.filter(p => p.id !== 'integrationIntervalQubits')

  const renderParamItem = (config) => (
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
  )

  return (
    <div className="param-setting-section">
      {messageContextHolder}
      <Card size="small" style={{ backgroundColor: '#f9fafb', minHeight: 180 }}>
        <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 12 }}>
            {t('riskAttribution.paramConfig') || '参数配置'}
        </Text>
        <Form layout="vertical" className="param-form">
          <Row gutter={12}>
            {commonParamsList.map(renderParamItem)}
          </Row>

          {schemeParamsList.length > 0 && (
            <>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12, marginTop: 16 }}>
                    <Text strong style={{ fontSize: 13, marginRight: 16 }}>
                        {t('riskAttribution.extractionSchemeParams') || '提取方案参数'}
                    </Text>
                    <Space size="middle">
                        <a className="scheme-link" href="https://qiskit-community.github.io/qiskit-algorithms/stubs/qiskit_algorithms.FasterAmplitudeEstimation.html" target="_blank" rel="noopener noreferrer">F-QAE</a>
                        <a className="scheme-link" href="https://qiskit-community.github.io/qiskit-algorithms/stubs/qiskit_algorithms.IterativeAmplitudeEstimation.html" target="_blank" rel="noopener noreferrer">I-QAE</a>
                        <a className="scheme-link" href="https://qiskit-community.github.io/qiskit-algorithms/stubs/qiskit_algorithms.MaximumLikelihoodAmplitudeEstimation.html" target="_blank" rel="noopener noreferrer">ML-QAE</a>
                    </Space>
                </div>
                <Row gutter={12}>
                    {schemeParamsList.map(renderParamItem)}
                </Row>
            </>
          )}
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

      {/* Template Drawer */}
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
          type={13} // Use a different type ID for Risk Attribution
          columns={templateColumns}
          onApply={handleApplyTemplate}
          onSaving={setSavingTemplate}
        />
      </Drawer>
    </div>
  )
}
