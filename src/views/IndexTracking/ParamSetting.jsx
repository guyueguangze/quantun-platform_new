import { useRef, useState } from 'react'
import { Form, InputNumber, Select, Card, Row, Col, Slider, Button, Space, Drawer, Tooltip, message } from 'antd'
import { SaveOutlined, FileTextOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import ParamTemplate from './ParamTemplate'

const TEMPLATE_TYPE = 41

export default function ParamSetting({ params, onParamsChange }) {
  const { t } = useTranslation()
  const [messageApi, messageContextHolder] = message.useMessage()
  const templateRef = useRef(null)
  const [savingTemplate, setSavingTemplate] = useState(false)
  const [drawerVisible, setDrawerVisible] = useState(false)

  const handleChange = (field, value) => {
    onParamsChange({ ...params, [field]: value })
  }

  const handleSaveTemplate = () => {
    if (templateRef.current) {
      templateRef.current.saveTemplate(params)
    }
  }

  const handleApplyTemplate = (data) => {
    onParamsChange({ ...params, ...data })
    setDrawerVisible(false)
    messageApi.open({ type: 'success', content: t('optionPricing.templateApplied') })
  }

  const templateColumns = [
    { title: t('indexTracking.solver'), key: 'solver' },
    { title: t('indexTracking.k'), key: 'k' },
    { title: t('indexTracking.notional'), key: 'notional' },
    { title: t('indexTracking.boardLot'), key: 'boardLot' },
    { title: t('indexTracking.valFrac'), key: 'valFrac' },
  ]

  const solverOptions = [
    { value: 'sa_python', label: t('indexTracking.solverSA') },
    { value: 'qaoa', label: t('indexTracking.solverQAOA') },
  ]

  return (
    <div className="param-setting-section">
      {messageContextHolder}
      <Card size="small" style={{ backgroundColor: '#f9fafb' }}>
        <Form layout="vertical" size="small">
          <Row gutter={12}>
            {/* 基数约束 k */}
            <Col span={12}>
              <Form.Item
                label={<span style={{ fontWeight: 600, fontSize: 13 }}>{t('indexTracking.k')}</span>}
                style={{ marginBottom: 6 }}
              >
                <InputNumber
                  value={params.k}
                  onChange={(v) => handleChange('k', v)}
                  min={1} max={20} step={1} precision={0}
                  style={{ width: '100%' }}
                  controls={{ position: 'right' }}
                />
              </Form.Item>
              <Slider value={params.k} onChange={(v) => handleChange('k', v)} min={1} max={20} step={1} />
            </Col>

            {/* 每资产比特数 */}
            <Col span={12}>
              <Form.Item
                label={<span style={{ fontWeight: 600, fontSize: 13 }}>{t('indexTracking.lotBits')}</span>}
                style={{ marginBottom: 6 }}
              >
                <InputNumber
                  value={params.lotBits}
                  onChange={(v) => handleChange('lotBits', v)}
                  min={1} max={8} step={1} precision={0}
                  style={{ width: '100%' }}
                  controls={{ position: 'right' }}
                />
              </Form.Item>
              <Slider value={params.lotBits} onChange={(v) => handleChange('lotBits', v)} min={1} max={8} step={1} />
            </Col>

            {/* 验证集比例 */}
            <Col span={12}>
              <Form.Item
                label={<span style={{ fontWeight: 600, fontSize: 13 }}>{t('indexTracking.valFrac')}</span>}
                style={{ marginBottom: 6 }}
              >
                <InputNumber
                  value={params.valFrac}
                  onChange={(v) => handleChange('valFrac', v)}
                  min={0.05} max={0.5} step={0.05} precision={2}
                  style={{ width: '100%' }}
                  controls={{ position: 'right' }}
                />
              </Form.Item>
              <Slider value={params.valFrac} onChange={(v) => handleChange('valFrac', v)} min={0.05} max={0.5} step={0.05} />
            </Col>

            {/* 总资金 */}
            <Col span={12}>
              <Form.Item
                label={<span style={{ fontWeight: 600, fontSize: 13 }}>{t('indexTracking.notional')}</span>}
                style={{ marginBottom: 6 }}
              >
                <InputNumber
                  value={params.notional}
                  onChange={(v) => handleChange('notional', v)}
                  min={1000} step={10000}
                  style={{ width: '100%' }}
                  controls={{ position: 'right' }}
                  formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(v) => v.replace(/,/g, '')}
                />
              </Form.Item>
            </Col>

            {/* 最小交易单位 */}
            <Col span={12}>
              <Form.Item
                label={<span style={{ fontWeight: 600, fontSize: 13 }}>{t('indexTracking.boardLot')}</span>}
                style={{ marginBottom: 6 }}
              >
                <InputNumber
                  value={params.boardLot}
                  onChange={(v) => handleChange('boardLot', v)}
                  min={1} step={100} precision={0}
                  style={{ width: '100%' }}
                  controls={{ position: 'right' }}
                />
              </Form.Item>
            </Col>

            {/* 求解器 */}
            <Col span={12}>
              <Form.Item
                label={<span style={{ fontWeight: 600, fontSize: 13 }}>{t('indexTracking.solver')}</span>}
                style={{ marginBottom: 6 }}
              >
                <Select
                  value={params.solver}
                  onChange={(v) => handleChange('solver', v)}
                  options={solverOptions}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>

        {/* 模板操作按钮 */}
        <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid #f0f0f0' }}>
          <Space>
            <Tooltip title={t('optionPricing.saveTemplate')}>
              <Button
                icon={<SaveOutlined />}
                onClick={handleSaveTemplate}
                loading={savingTemplate}
              >
                {t('optionPricing.save')}
              </Button>
            </Tooltip>
            <Tooltip title={t('optionPricing.templateManagement')}>
              <Button
                icon={<FileTextOutlined />}
                onClick={() => setDrawerVisible(true)}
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
        width={680}
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        forceRender
      >
        <ParamTemplate
          ref={templateRef}
          type={TEMPLATE_TYPE}
          columns={templateColumns}
          onApply={handleApplyTemplate}
          onSaving={setSavingTemplate}
        />
      </Drawer>
    </div>
  )
}
