import { useState, useEffect, useImperativeHandle, forwardRef } from 'react'
import { Table, Button, message, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import { saveTemplate, getTemplates, delTemplate } from '@/api'

const ParamTemplate = forwardRef(({ type, columns = [], onApply, onSaving, autoApplyFirst = false }, ref) => {
  const { t } = useTranslation()
  const [messageApi, messageContextHolder] = message.useMessage()
  const [templateList, setTemplateList] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchTemplates = async () => {
    try {
      setLoading(true)
      const res = await getTemplates({ type })
      const list = res.map((item) => {
        const { param, ...rest } = item
        let parsed = {}
        try { parsed = JSON.parse(param) } catch (e) {}
        return { ...rest, ...parsed }
      })
      setTemplateList(list)
      if (autoApplyFirst && list.length > 0) {
        // 自动应用最后一个模板
        const last = list[list.length - 1]
        const { id, createTime, ...rest } = last
        if (onApply) onApply(rest)
      }
    } catch {
      messageApi.open({ type: 'error', content: t('common.failed') })
    } finally {
      setLoading(false)
    }
  }

  const handleSaveTemplate = async (saveData) => {
    try {
      if (onSaving) onSaving(true)
      await saveTemplate({ type, param: JSON.stringify(saveData) })
      messageApi.open({ type: 'success', content: t('optionPricing.saveSuccess') })
      await fetchTemplates()
    } catch (e) {
      messageApi.open({ type: 'error', content: e.message || t('optionPricing.saveFailed') })
    } finally {
      if (onSaving) onSaving(false)
    }
  }

  const handleApply = (rowData) => {
    const { id, createTime, ...rest } = rowData
    if (onApply) onApply(rest)
    messageApi.open({ type: 'success', content: t('optionPricing.templateApplied') })
  }

  const handleDelete = async (rowData) => {
    try {
      await delTemplate({ id: rowData.id })
      messageApi.open({ type: 'success', content: t('common.deleteSuccess') })
      await fetchTemplates()
    } catch {
      messageApi.open({ type: 'error', content: t('common.failed') })
    }
  }

  useImperativeHandle(ref, () => ({
    saveTemplate: handleSaveTemplate,
    fetchTemplates,
  }))

  useEffect(() => { fetchTemplates() }, [type])

  const tableColumns = [
    { title: t('optionPricing.createTime'), dataIndex: 'createTime', key: 'createTime', width: 160 },
    ...columns.map((col) => ({
      title: col.title,
      dataIndex: col.key,
      key: col.key,
      width: col.width || 120,
      ellipsis: true,
      render: (v) => v ?? '-',
    })),
    {
      title: t('portfolioOptimization.operation'),
      key: 'op',
      width: 90,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <a onClick={() => handleApply(record)}>{t('optionPricing.use')}</a>
          <a onClick={() => handleDelete(record)} style={{ color: '#ff4d4f' }}>{t('common.delete')}</a>
        </Space>
      ),
    },
  ]

  return (
    <div>
      {messageContextHolder}
      <Table
        dataSource={templateList}
        columns={tableColumns}
        rowKey="id"
        size="small"
        loading={loading}
        pagination={false}
        scroll={{ y: 400 }}
        locale={{ emptyText: t('portfolioOptimization.emptyText') }}
      />
    </div>
  )
})

ParamTemplate.displayName = 'ParamTemplate'
export default ParamTemplate
