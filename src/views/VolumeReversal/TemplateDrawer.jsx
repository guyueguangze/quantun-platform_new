import { useState, useEffect, useMemo } from 'react'
import { Drawer, Table, Button, Space, message, Popconfirm } from 'antd'
import { DeleteOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { getTemplates, deleteTemplate, saveTemplate } from '@/api/quantum'

export default function TemplateDrawer({ open, onClose, type, onApply }) {
  const { t } = useTranslation()
  const [messageApi, messageContextHolder] = message.useMessage()
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      fetchTemplates()
    }
  }, [open, type])

  const fetchTemplates = async () => {
    try {
      setLoading(true)
      const response = await getTemplates({ type })
      if (Array.isArray(response)) {
        const formattedTemplates = response.map((item) => {
          let parsedParams = item.param
          if (typeof item.param === 'string') {
            try {
              parsedParams = JSON.parse(item.param)
            } catch (error) {
              console.error('Parse template param failed:', error)
              parsedParams = {}
            }
          }

          return {
            ...item,
            params: parsedParams,
          }
        })
        setTemplates(formattedTemplates)
      } else {
        setTemplates([])
      }
    } catch (error) {
      messageApi.open({
        type: 'error',
        content: t('volumeReversal.failed_to_load_templates'),
      })
      console.error('Failed to load templates:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApply = (record) => {
    onApply(record.params)
    messageApi.open({
      type: 'success',
      content: t('volumeReversal.template_applied'),
    })
    onClose()
  }

  const handleDelete = async (id) => {
    try {
      await deleteTemplate({ id })
      messageApi.open({
        type: 'success',
        content: t('volumeReversal.template_deleted'),
      })
      fetchTemplates()
    } catch (error) {
      messageApi.open({
        type: 'error',
        content: t('volumeReversal.failed_to_delete_template'),
      })
    }
  }

  const columns = useMemo(
    () => [
      {
        title: t('volumeReversal.array_data'),
        dataIndex: ['params', 'arrayData'],
        key: 'arrayData',
        render: (data) => {
          if (Array.isArray(data)) {
            return data.join(', ')
          }
          return '-'
        },
        ellipsis: true,
        width: 200,
      },
      {
        title: t('volumeReversal.trading_volume'),
        dataIndex: ['params', 'tradingVolume'],
        key: 'tradingVolume',
        width: 100,
        align: 'center',
      },
      {
        title: t('volumeReversal.risk_measurement'),
        dataIndex: ['params', 'riskMeasurementValue'],
        key: 'riskMeasurementValue',
        width: 120,
        align: 'center',
        render: (value) => value?.toFixed(2) || '-',
      },
      {
        title: t('volumeReversal.creation_time'),
        dataIndex: 'createTime',
        key: 'createTime',
        width: 180,
        render: (time) => time || '-',
      },
      {
        title: t('volumeReversal.operation'),
        key: 'operation',
        width: 120,
        align: 'center',
        render: (_, record) => (
          <Space size="small">
            <Button
              type="primary"
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => handleApply(record)}
            >
              {t('volumeReversal.apply')}
            </Button>
            <Popconfirm
              title={t('volumeReversal.confirm_delete')}
              description={t('volumeReversal.confirm_delete_template')}
              onConfirm={() => handleDelete(record.id)}
              okText={t('volumeReversal.yes')}
              cancelText={t('volumeReversal.no')}
            >
              <Button danger size="small" icon={<DeleteOutlined />}>
                {t(' ')}
              </Button>
            </Popconfirm>
          </Space>
        ),
      },
    ],
    [t]
  )

  return (
    <>
      {messageContextHolder}
      <Drawer
        title={t('volumeReversal.parameter_templates')}
        placement="right"
        onClose={onClose}
        open={open}
        width={1000}
        bodyStyle={{ padding: '24px' }}
      >
        <Table
          columns={columns}
          dataSource={templates}
          loading={loading}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `${t('volumeReversal.total')}: ${total}`,
          }}
          size="small"
        />
      </Drawer>
    </>
  )
}
