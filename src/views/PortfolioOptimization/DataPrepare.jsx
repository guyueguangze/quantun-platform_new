import { useState, useCallback, useRef } from 'react'
import {
  Select,
  Button,
  Table,
  message,
  Space,
  Card,
  Drawer,
  Tooltip,
} from 'antd'
import { SaveOutlined, FileTextOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { getSecurityInfo } from '@/api'
import ParamTemplate from './ParamTemplate'
import './DataPrepare.less'

export default function DataPrepare({
  selectedSecurities,
  onSecuritiesChange,
  displayStocks = [],
}) {
  const { t } = useTranslation()
  const [messageApi, messageContextHolder] = message.useMessage()
  const [searchValue, setSearchValue] = useState([])
  const [searchOptions, setSearchOptions] = useState([])
  const [loading, setLoading] = useState(false)
  const [savingTemplate, setSavingTemplate] = useState(false)
  const [templateDrawerVisible, setTemplateDrawerVisible] = useState(false)
  const searchTimeoutRef = useRef(null)
  const remoteDataMapRef = useRef({})
  const templateRef = useRef(null)

  // 搜索证券
  const handleSearch = useCallback(
    (query) => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }

      if (!query) {
        setSearchOptions([])
        return
      }

      searchTimeoutRef.current = setTimeout(async () => {
        setLoading(true)
        try {
          const result = await getSecurityInfo({ queryText: query })
          const options = result.map((item) => {
            remoteDataMapRef.current[item.scode] = item
            return {
              value: item.scode,
              label: `${item.code} ${item.name}`,
              item: item,
            }
          })
          setSearchOptions(options)
        } catch (error) {
          console.error('Search error:', error)
          messageApi.open({
            type: 'error',
            content: t('common.failed'),
          })
        } finally {
          setLoading(false)
        }
      }, 300)
    },
    [t]
  )

  // 添加证券
  const handleAdd = () => {
    if (searchValue.length === 0) {
      messageApi.open({
        type: 'warning',
        content: t('portfolioOptimization.selectAtLeastOne'),
      })
      return
    }

    const sourceDataObj = {}
    selectedSecurities.forEach((item) => {
      sourceDataObj[item.scode] = item.scode
    })

    const newData = searchValue
      .map((scode) => remoteDataMapRef.current[scode])
      .filter((item) => item && !sourceDataObj[item.scode])

    if (newData.length === 0) {
      messageApi.open({
        type: 'warning',
        content: '所选证券已存在',
      })
      return
    }

    onSecuritiesChange([...selectedSecurities, ...newData])
    setSearchValue([])
    setSearchOptions([])
    messageApi.open({
      type: 'success',
      content: t('common.success'),
    })
  }

  // 删除证券
  const handleDelete = (record) => {
    const newData = selectedSecurities.filter(
      (item) => item.scode !== record.scode
    )
    onSecuritiesChange(newData)
    messageApi.open({
      type: 'success',
      content: t('common.success'),
    })
  }

  // 重置
  const handleReset = () => {
    onSecuritiesChange([])
    setSearchValue([])
    setSearchOptions([])
    messageApi.open({
      type: 'success',
      content: t('common.reset'),
    })
  }

  // 保存模板
  const handleSaveTemplate = () => {
    if (selectedSecurities.length === 0) {
      messageApi.open({
        type: 'warning',
        content: '请先选择证券',
      })
      return
    }
    const names = selectedSecurities.map((item) => item.name).join(',')
    const saveData = {
      names,
      list: selectedSecurities,
    }
    if (templateRef.current) {
      templateRef.current.saveTemplate(saveData)
    }
  }

  // 应用模板（替换现有列表）
  const handleApplyTemplate = (data) => {
    if (data.list && Array.isArray(data.list)) {
      onSecuritiesChange(data.list)
      setTemplateDrawerVisible(false)
      messageApi.open({
        type: 'success',
        content: t('optionPricing.templateApplied'),
      })
    }
  }

  const columns = [
    {
      title: t('portfolioOptimization.code'),
      dataIndex: 'code',
      key: 'code',
      width: 100,
    },
    {
      title: t('portfolioOptimization.name'),
      dataIndex: 'name',
      key: 'name',
      width: 200,
      ellipsis: true,
    },
    {
      title: t('portfolioOptimization.type'),
      dataIndex: 'kindName',
      key: 'kindName',
      width: 100,
    },
    {
      title: t('portfolioOptimization.operation'),
      key: 'operation',
      width: 80,
      render: (_, record) => {
        // 只有在 selectedSecurities 中的证券才显示删除按钮 (即用户自己选的)
        const isSelected = selectedSecurities.some(s => s.scode === record.scode);
        if (!isSelected) return null;
        
        return (
          <a
            onClick={() => handleDelete(record)}
            style={{ color: '#1890ff', cursor: 'pointer' }}
          >
            {t('common.delete')}
          </a>
        );
      },
    },
  ]

  // 模板列配置
  const templateColumns = [
    {
      title: t('portfolioOptimization.name'),
      key: 'names',
      width: 200,
      ellipsis: true,
    },
  ]

  return (
    <div className="data-prepare-section">
      {messageContextHolder}
      <div className="search-area" style={{ marginBottom: 12 }}>
        <Space.Compact style={{ width: '100%' }}>
          <Select
            mode="multiple"
            value={searchValue}
            onChange={setSearchValue}
            onSearch={handleSearch}
            filterOption={false}
            placeholder={t('portfolioOptimization.chooseSecu')}
            loading={loading}
            options={searchOptions}
            style={{ flex: 1 }}
            notFoundContent={
              loading
                ? t('portfolioOptimization.searching')
                : t('portfolioOptimization.emptyText')
            }
          />
          <Button type="primary" onClick={handleAdd}>
            {t('common.add')}
          </Button>
        </Space.Compact>
      </div>

      <Card style={{ backgroundColor: '#f9fafb', minHeight: 200 }}>
        <div className="table-area">
          <Table
            dataSource={[...selectedSecurities, ...displayStocks]}
            columns={columns}
            rowKey="scode"
            size="small"
            scroll={{ y: 120 }}
            pagination={false}
            locale={{
              emptyText: t('portfolioOptimization.emptyText'),
            }}
          />
        </div>

        <div className="action-area" style={{ marginTop: 8 }}>
          <Space>
            <Button onClick={handleReset}>{t('common.reset')}</Button>
            <Tooltip title={t('optionPricing.saveTemplate')}>
              <Button
                type="default"
                icon={<SaveOutlined />}
                onClick={handleSaveTemplate}
                loading={savingTemplate}
                disabled={savingTemplate || selectedSecurities.length === 0}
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

      {/* 模板管理抽屉 */}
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
          type={11}
          columns={templateColumns}
          onApply={handleApplyTemplate}
          onSaving={setSavingTemplate}
          autoApplyFirst
        />
      </Drawer>
    </div>
  )
}
