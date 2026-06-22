import { Form, Select, Row, Col, Typography } from 'antd'
import { useTranslation } from 'react-i18next'

const { Text } = Typography

export default function AdvancedSettings({
  resultExtractionScheme,
  onResultExtractionSchemeChange,
}) {
  const { t } = useTranslation()

  const schemeOptions = [
    { value: 'I-QAE', label: 'I-QAE' },
    { value: 'F-QAE', label: 'F-QAE' },
    { value: 'ML-QAE', label: 'ML-QAE' },
    { value: 'Statevector', label: 'Statevector' },
  ]

  return (
    <div className="advanced-settings-section">
      <Form layout="vertical">
        <Row gutter={12}>
          <Col span={24}>
            <Form.Item
              label={
                <span style={{ fontSize: 13 }}>
                  {t('riskAttribution.resultExtractionScheme') || '结果提取方案'}
                </span>
              }
              style={{ marginBottom: 12 }}
            >
              <Select
                value={resultExtractionScheme}
                onChange={onResultExtractionSchemeChange}
                options={schemeOptions}
                size="small"
              />
            </Form.Item>
          </Col>
        </Row>
        
        <div style={{ marginBottom: 12 }}>
          <Text strong style={{ fontSize: 13 }}>
            {t('riskAttribution.riskAttribution') || '风险归因'}
          </Text>
          {/* Add Risk Attribution content if needed, for now just a placeholder or title as requested */}
        </div>

        <div style={{ marginBottom: 12 }}>
          <Text strong style={{ fontSize: 13 }}>
            {t('riskAttribution.quantumCircuit') || '量子电路'}
          </Text>
          {/* Add Quantum Circuit content/settings if needed */}
        </div>
      </Form>
    </div>
  )
}
