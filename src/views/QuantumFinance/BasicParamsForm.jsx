import { Form, InputNumber, Radio, Row, Col } from 'antd'
import { useTranslation } from 'react-i18next'
import './BasicParamsForm.less'

const BasicParamsForm = ({ params, onChange }) => {
  const { t } = useTranslation()

  const handleChange = (field, value) => {
    onChange({
      ...params,
      [field]: value,
    })
  }

  return (
    <div className="basic-params-form">
      <div className="form-section">
        <Form layout="vertical" className="params-form">
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item label={t('optionPricing.stockPrice')}>
                <InputNumber
                  value={params.stockPrice}
                  onChange={(value) => handleChange('stockPrice', value)}
                  min={0.01}
                  max={10000}
                  step={0.01}
                  precision={2}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item label={t('optionPricing.strikePrice')}>
                <InputNumber
                  value={params.strikePrice}
                  onChange={(value) => handleChange('strikePrice', value)}
                  min={0.01}
                  max={10000}
                  step={1}
                  precision={2}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item label={t('optionPricing.expiration')}>
                <InputNumber
                  value={params.expiration}
                  onChange={(value) => handleChange('expiration', value)}
                  min={0.01}
                  max={10}
                  step={0.01}
                  precision={2}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item label={t('optionPricing.riskFreeRate')}>
                <InputNumber
                  value={params.riskFreeRate}
                  onChange={(value) => handleChange('riskFreeRate', value)}
                  min={0}
                  max={1}
                  step={0.001}
                  precision={3}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item label={t('optionPricing.volatility')}>
                <InputNumber
                  value={params.volatility}
                  onChange={(value) => handleChange('volatility', value)}
                  min={0}
                  max={1}
                  step={0.01}
                  precision={2}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item label={t('optionPricing.optionType')}>
                <Radio.Group
                  value={params.optionType}
                  onChange={(e) => handleChange('optionType', e.target.value)}
                  className="option-type-radio"
                >
                  <Radio.Button value="call">
                    {t('optionPricing.callOption')}
                  </Radio.Button>
                  <Radio.Button value="put">
                    {t('optionPricing.putOption')}
                  </Radio.Button>
                </Radio.Group>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>
    </div>
  )
}

export default BasicParamsForm
