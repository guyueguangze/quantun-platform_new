import { Form, Select, Row, Col } from 'antd'
import { useTranslation } from 'react-i18next'
import './ModuleSelect.less'

export default function ModuleSelect({
  scaleModel,
  lambdaModel,
  onScaleModelChange,
  onLambdaModelChange,
}) {
  const { t } = useTranslation()

  const scaleModelOptions = [
    { value: 1, label: t('portfolioOptimization.scaleModel1') },
    { value: 2, label: t('portfolioOptimization.scaleModel2') },
    { value: 3, label: t('portfolioOptimization.scaleModel3') },
  ]

  const lambdaModelOptions = [
    { value: 1, label: t('portfolioOptimization.lambdaModel1') },
    { value: 2, label: t('portfolioOptimization.lambdaModel2') },
    { value: 3, label: t('portfolioOptimization.lambdaModel3') },
  ]

  return (
    <div className="module-select-section">
      <Form layout="vertical">
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item
              label={
                <span style={{ fontSize: 13 }}>
                  {t('portfolioOptimization.scaleModelModule')}
                </span>
              }
              style={{ marginBottom: 0 }}
            >
              <Select
                value={scaleModel}
                onChange={onScaleModelChange}
                options={scaleModelOptions}
                size="small"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label={
                <span style={{ fontSize: 13 }}>
                  {t('portfolioOptimization.lambdaModelModule')}
                </span>
              }
              style={{ marginBottom: 0 }}
            >
              <Select
                value={lambdaModel}
                onChange={onLambdaModelChange}
                options={lambdaModelOptions}
                size="small"
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </div>
  )
}
