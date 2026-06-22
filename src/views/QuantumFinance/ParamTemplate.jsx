import { useState, useEffect, forwardRef, useImperativeHandle } from 'react'
import { Table, Button, message, Popconfirm, Empty, Tag, Space, Modal, Input } from 'antd'
import { ClockCircleOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { saveTemplate, getTemplates, deleteTemplate } from '@/api/quantum'
import './ParamTemplate.less'

const ParamTemplate = forwardRef(
  ({ type, columns, onApply, onSaving }, ref) => {
    const { t } = useTranslation()
    const [messageApi, messageContextHolder] = message.useMessage()
    const [templateList, setTemplateList] = useState([])
    const [loading, setLoading] = useState(false)

    // 暴露方法给父组件
    useImperativeHandle(ref, () => ({
      saveTemplate: handleSaveTemplate,
    }))

    useEffect(() => {
      fetchTemplates()
    }, [type])

    // 获取模板列表
    const fetchTemplates = async () => {
      try {
        const response = await getTemplates({ type })

        // 解析模板数据
        const parsedData = response.map((item) => {
          const { param, ...rest } = item
          let parsedParam = {}
          try {
            parsedParam = JSON.parse(param || '{}')
          } catch (error) {
            console.error('解析参数失败:', error)
          }
          return {
            ...rest,
            ...parsedParam,
            key: item.id,
          }
        })

        setTemplateList(parsedData)
      } catch (error) {
        console.error('获取模板列表失败:', error)
      }
    }

    // 保存模板
    const handleSaveTemplate = async (saveData) => {
      console.log('ParamTemplate handleSaveTemplate 被调用', { type, saveData })
      if (onSaving) onSaving(true)
      setLoading(true)

      try {
        const result = await saveTemplate({
          type,
          param: JSON.stringify(saveData),
        })
        console.log('保存模板成功', result)
        messageApi.open({
          type: 'success',
          content: t('optionPricing.saveSuccess'),
        })
        await fetchTemplates()
      } catch (error) {
        console.error('保存模板失败', error)
        messageApi.open({
          type: 'error',
          content: error.message || t('optionPricing.saveFailed'),
        })
      } finally {
        setLoading(false)
        if (onSaving) onSaving(false)
      }
    }

    // 应用模板
    const handleApply = (record) => {
      // eslint-disable-next-line no-unused-vars
      const { key, id, createTime, ...rest } = record
      if (onApply) {
        onApply(rest)
      }
      messageApi.open({
        type: 'success',
        content: t('optionPricing.templateApplied'),
      })
    }

    // 删除模板
    const handleDelete = async (record) => {
      try {
        await deleteTemplate({ id: record.id })
        messageApi.open({
          type: 'success',
          content: t('optionPricing.deleteSuccess'),
        })
        await fetchTemplates()
      } catch (error) {
        messageApi.open({
          type: 'error',
          content: error.message || t('optionPricing.deleteFailed'),
        })
      }
    }

    // 构建表格列
    const tableColumns = [
      {
        title: (
          <Space size={4}>
            <ClockCircleOutlined style={{ fontSize: '12px' }} />
            <span>{t('optionPricing.createTime')}</span>
          </Space>
        ),
        dataIndex: 'createTime',
        key: 'createTime',
        ellipsis: true,
        render: (text) => (
          <span style={{ fontSize: '12px', color: '#666' }}>{text}</span>
        ),
      },
      ...columns.map((col) => ({
        title: col.title,
        dataIndex: col.key,
        key: col.key,
        ellipsis: true,
        render: (text, record) => {
          // 如果有自定义的处理方法
          if (col.dealMethod) {
            const displayText = col.dealMethod(text, record)
            return <Tag color="blue">{displayText}</Tag>
          }
          return <Tag color="blue">{text}</Tag>
        },
      })),
      {
        title: t('optionPricing.operation'),
        key: 'operation',
        fixed: 'right',
        align: 'center',
        render: (_, record) => (
          <Space size={4}>
            <Button
              type="primary"
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => handleApply(record)}
            >
              {t('optionPricing.apply')}
            </Button>
            <Popconfirm
              title={t('optionPricing.confirmDelete')}
              onConfirm={() => handleDelete(record)}
              okText={t('optionPricing.confirm')}
              cancelText={t('optionPricing.cancel')}
            >
              <Button type="text" size="small" danger>
                {t('optionPricing.delete')}
              </Button>
            </Popconfirm>
          </Space>
        ),
      },
    ]

    return (
      <div className="param-template-container">
        {messageContextHolder}
        {templateList.length === 0 && !loading ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <div style={{ color: '#999', lineHeight: 1.6 }}>
                <div>{t('optionPricing.noTemplates')}</div>
                <div style={{ fontSize: '12px', marginTop: '4px' }}>
                  {t('optionPricing.saveTemplateHint')}
                </div>
              </div>
            }
            style={{ padding: '40px 0' }}
          />
        ) : (
          <Table
            columns={tableColumns}
            dataSource={templateList}
            loading={loading}
            pagination={false}
            scroll={{ x: 'max-content', y: 280 }}
            size="small"
            showHeader={templateList.length > 0}
            locale={{
              emptyText: t('optionPricing.noTemplates'),
            }}
          />
        )}
      </div>
    )
  }
)

ParamTemplate.displayName = 'ParamTemplate'

export default ParamTemplate
