import { useState, useEffect, useImperativeHandle, forwardRef } from 'react'
import { Table, Button, message, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import { saveTemplate, getTemplates, delTemplate } from '@/api'

const ParamTemplate = forwardRef(
  ({ type, columns = [], onApply, onSaving, autoApplyFirst = false }, ref) => {
    const { t } = useTranslation()
    const [messageApi, messageContextHolder] = message.useMessage()
    const [templateList, setTemplateList] = useState([])
    const [loading, setLoading] = useState(false)

    // 获取模板列表
    const fetchTemplates = async () => {
      try {
        setLoading(true)
        const res = await getTemplates({ type })
        const processedList = res.map((item) => {
          const { param, ...rest } = item
          let parsedParam = {}
          try {
            parsedParam = JSON.parse(param)
          } catch (e) {
            console.error('Parse param error:', e)
          }
          const newData = { ...rest, ...parsedParam }

          // 处理列数据显示
          columns.forEach((col) => {
            if (col.dealMethod) {
              newData[col.key + 'Txt'] = col.dealMethod(newData[col.key])
            }
          })

          return newData
        })
        setTemplateList(processedList)
        if (autoApplyFirst && processedList.length > 0) {
          // 自动应用最后一个模板
          const last = processedList[processedList.length - 1]
          const { id, createTime, ...rest } = last
          const cleanData = {}
          Object.keys(rest).forEach((key) => {
            if (!key.endsWith('Txt')) {
              cleanData[key] = rest[key]
            }
          })
          if (onApply) onApply(cleanData)
        }
      } catch (error) {
        console.error('Fetch templates error:', error)
        messageApi.open({
          type: 'error',
          content: t('common.failed'),
        })
      } finally {
        setLoading(false)
      }
    }

    // 保存模板
    const handleSaveTemplate = async (saveData) => {
      try {
        if (onSaving) onSaving(true)
        await saveTemplate({
          type,
          param: JSON.stringify(saveData),
        })
        messageApi.open({
          type: 'success',
          content: t('optionPricing.saveSuccess'),
        })
        await fetchTemplates()
      } catch (error) {
        console.error('Save template error:', error)
        messageApi.open({
          type: 'error',
          content: error.message || t('optionPricing.saveFailed'),
        })
      } finally {
        if (onSaving) onSaving(false)
      }
    }

    // 应用模板
    const handleApply = (rowData) => {
      const { id, createTime, ...rest } = rowData
      // 移除 Txt 后缀的字段
      const cleanData = {}
      Object.keys(rest).forEach((key) => {
        if (!key.endsWith('Txt')) {
          cleanData[key] = rest[key]
        }
      })
      if (onApply) {
        onApply(cleanData)
      }
      messageApi.open({
        type: 'success',
        content: t('optionPricing.templateApplied'),
      })
    }

    // 删除模板
    const handleDelete = async (rowData) => {
      try {
        await delTemplate({ id: rowData.id })
        messageApi.open({
          type: 'success',
          content: t('common.deleteSuccess'),
        })
        await fetchTemplates()
      } catch (error) {
        console.error('Delete template error:', error)
        messageApi.open({
          type: 'error',
          content: t('common.failed'),
        })
      }
    }

    // 暴露方法给父组件
    useImperativeHandle(ref, () => ({
      saveTemplate: handleSaveTemplate,
      fetchTemplates,
    }))

    useEffect(() => {
      fetchTemplates()
    }, [type])

    // 构建表格列
    const tableColumns = [
      {
        title: t('optionPricing.createTime'),
        dataIndex: 'createTime',
        key: 'createTime',
        width: 160,
      },
      ...columns.map((col) => ({
        title: col.title,
        dataIndex: col.key,
        key: col.key,
        width: col.width || col.minWidth || 120,
        ellipsis: true,
        render: (text, record) => {
          return record[col.key + 'Txt'] || record[col.key] || '-'
        },
      })),
      {
        title: t('portfolioOptimization.operation'),
        key: 'operation',
        width: 90,
        fixed: 'right',
        render: (_, record) => (
          <Space size="small">
            <a onClick={() => handleApply(record)}>{t('optionPricing.use')}</a>
            <a onClick={() => handleDelete(record)}>{t('common.delete')}</a>
          </Space>
        ),
      },
    ]

    return (
      <div className="param-template">
        {messageContextHolder}
        <Table
          dataSource={templateList}
          columns={tableColumns}
          rowKey="id"
          size="small"
          loading={loading}
          pagination={false}
          scroll={{ y: 300 }}
          locale={{
            emptyText: t('portfolioOptimization.emptyText'),
          }}
        />
      </div>
    )
  }
)

ParamTemplate.displayName = 'ParamTemplate'

export default ParamTemplate
