import { Drawer, Table, Button, Empty, Popconfirm, message, Space } from 'antd'
import { DeleteOutlined, CheckOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { useState, useEffect } from 'react'
import { getTemplates, deleteTemplate } from '@/api/quantum'

export default function TemplateDrawer({
  open,
  onClose,
  onApplyTemplate,
  templateType,
}) {
  const { t } = useTranslation()
  const [messageApi, messageContextHolder] = message.useMessage()
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(false)

  // 加载模板列表
  const loadTemplates = async () => {
    setLoading(true)
    try {
      const response = await getTemplates({ type: templateType })
      setTemplates(response || [])
    } catch (error) {
      messageApi.open({
        type: 'error',
        content: error.message || t('dimensionalityReduction.loadFailed'),
      })
    } finally {
      setLoading(false)
    }
  }

  // 应用模板
  const handleApply = (template) => {
    try {
      const params = JSON.parse(template.param)
      onApplyTemplate(params)
      onClose()
      messageApi.open({
        type: 'success',
        content: t('dimensionalityReduction.templateApplied'),
      })
    } catch (error) {
      messageApi.open({
        type: 'error',
        content: t('dimensionalityReduction.invalidTemplate'),
      })
    }
  }

  // 解析模板参数
  const parseTemplateParams = (template) => {
    try {
      const params = JSON.parse(template.param)
      return params
    } catch (error) {
      return {}
    }
  }

  // 删除模板
  const handleDelete = async (templateId) => {
    try {
      await deleteTemplate({ id: templateId })
      messageApi.open({
        type: 'success',
        content: t('dimensionalityReduction.deleteSuccess'),
      })
      loadTemplates()
    } catch (error) {
      messageApi.open({
        type: 'error',
        content: error.message || t('dimensionalityReduction.deleteFailed'),
      })
    }
  }

  useEffect(() => {
    if (open) {
      loadTemplates()
    }
  }, [open, templateType])

  // 定义表格列
  const columns = [
    {
      title: t('dimensionalityReduction.createTime'),
      dataIndex: 'createTime',
      key: 'createTime',
      width: 160,
      ellipsis: true,
    },
    {
      title: t('dimensionalityReduction.rows'),
      key: 'rows',
      width: 100,
      render: (_, record) => {
        const params = parseTemplateParams(record)
        return params.rows || params.n || '-'
      },
    },
    {
      title: t('dimensionalityReduction.columns'),
      key: 'columns',
      width: 100,
      render: (_, record) => {
        const params = parseTemplateParams(record)
        return params.columns || params.m || '-'
      },
    },
    {
      title: t('dimensionalityReduction.operation'),
      key: 'operation',
      width: 140,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => handleApply(record)}>
            {t('dimensionalityReduction.apply')}
          </Button>
          <Popconfirm
            title={t('dimensionalityReduction.confirmDelete')}
            onConfirm={() => handleDelete(record.id)}
            okText={t('dimensionalityReduction.confirm')}
            cancelText={t('dimensionalityReduction.cancel')}
          >
            <Button type="link" danger size="small">
              {t('dimensionalityReduction.delete')}
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <>
      {messageContextHolder}
      <Drawer
        title={t('dimensionalityReduction.templateManagement')}
        placement="right"
        onClose={onClose}
        open={open}
        width={600}
      >
        <Table
          columns={columns}
          dataSource={templates}
          loading={loading}
          rowKey="id"
          pagination={false}
          locale={{
            emptyText: (
              <Empty
                description={
                  <span>
                    {t('dimensionalityReduction.noTemplates')}
                    <br />
                    <span style={{ fontSize: 12, color: '#8c8c8c' }}>
                      {t('dimensionalityReduction.saveTemplateHint')}
                    </span>
                  </span>
                }
              />
            ),
          }}
          size="small"
        />
      </Drawer>
    </>
  )
}
