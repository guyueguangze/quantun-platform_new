import { useState, useCallback, useRef } from 'react'
import { Select, Button, Table, message, Space, Card, Tag, Drawer, Tooltip } from 'antd'
import { SaveOutlined, FileTextOutlined, DeleteOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { getSecurityInfo, saveTemplate, getTemplates, delTemplate } from '@/api'
import ParamTemplate from './ParamTemplate'

// 指数 kind=9, 股票 kind=1
const KIND_INDEX = 9
const KIND_STOCK = 1
const TEMPLATE_TYPE_DATA = 42  // 数据模板单独用42，避免和参数模板41冲突

export default function DataPrepare({ indexSecurity, assetSecurities, onIndexChange, onAssetsChange, displayStocks = [] }) {
  const { t } = useTranslation()
  const [messageApi, messageContextHolder] = message.useMessage()

  const [indexSearch, setIndexSearch] = useState([])
  const [indexOptions, setIndexOptions] = useState([])
  const [assetSearch, setAssetSearch] = useState([])
  const [assetOptions, setAssetOptions] = useState([])
  const [loading, setLoading] = useState(false)
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [savingTemplate, setSavingTemplate] = useState(false)

  const remoteMapRef = useRef({})
  const searchTimerRef = useRef(null)
  const templateRef = useRef(null)

  const doSearch = useCallback((query, setter) => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    if (!query) { setter([]); return }
    searchTimerRef.current = setTimeout(async () => {
      setLoading(true)
      try {
        const result = await getSecurityInfo({ queryText: query })
        const options = result.map((item) => {
          remoteMapRef.current[item.scode] = item
          return { value: item.scode, label: `${item.code} ${item.name}`, item }
        })
        setter(options)
      } catch {
        messageApi.open({ type: 'error', content: t('common.failed') })
      } finally {
        setLoading(false)
      }
    }, 300)
  }, [t])

  // 添加指数（只能选一只）
  const handleAddIndex = () => {
    if (!indexSearch.length) return
    const item = remoteMapRef.current[indexSearch[0]]
    if (!item) return
    onIndexChange(item)
    setIndexSearch([])
    setIndexOptions([])
  }

  // 添加资产
  const handleAddAssets = () => {
    if (!assetSearch.length) return
    const existing = new Set(assetSecurities.map((s) => s.scode))
    const newItems = assetSearch.map((s) => remoteMapRef.current[s]).filter((i) => i && !existing.has(i.scode))
    if (!newItems.length) { messageApi.open({ type: 'warning', content: '所选证券已存在' }); return }
    onAssetsChange([...assetSecurities, ...newItems])
    setAssetSearch([])
    setAssetOptions([])
  }

  const handleDeleteAsset = (scode) => {
    onAssetsChange(assetSecurities.filter((s) => s.scode !== scode))
  }

  // 保存模板
  const handleSaveTemplate = () => {
    if (!indexSecurity && !assetSecurities.length) {
      messageApi.open({ type: 'warning', content: '请先选择证券' }); return
    }
    templateRef.current?.saveTemplate({ index: indexSecurity, assets: assetSecurities })
  }

  // 应用模板
  const handleApplyTemplate = (data) => {
    if (data.index) onIndexChange(data.index)
    if (data.assets) onAssetsChange(data.assets)
    setDrawerVisible(false)
    messageApi.open({ type: 'success', content: t('optionPricing.templateApplied') })
  }

  const assetColumns = [
    {
      title: '代码', dataIndex: 'code', key: 'code', width: 90,
      render: (v) => <span style={{ fontWeight: 600, color: '#1890ff' }}>{v}</span>,
    },
    { title: '名称', dataIndex: 'name', key: 'name', ellipsis: true },
    {
      title: '类型', dataIndex: 'kindName', key: 'kindName', width: 80,
      render: (v) => <Tag color="blue">{v}</Tag>,
    },
    {
      title: '', key: 'op', width: 40,
      render: (_, r) => {
        const isSelected = assetSecurities.some(s => s.scode === r.scode);
        if (!isSelected) return null;
        return (
          <DeleteOutlined style={{ color: '#ff4d4f', cursor: 'pointer' }} onClick={() => handleDeleteAsset(r.scode)} />
        );
      },
    },
  ]

  const templateColumns = [
    { title: '指数', key: 'indexName', render: (_, r) => r.index?.name || '-' },
    { title: '资产数', key: 'assetCount', render: (_, r) => r.assets?.length || 0 },
  ]

  return (
    <div>
      {messageContextHolder}

      {/* 指数选择 */}
      <div style={{ marginBottom: 10 }}>
        <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 4 }}>追踪指数（选1只）</div>
        <Space.Compact style={{ width: '100%' }}>
          <Select
            mode="multiple"
            maxCount={1}
            value={indexSearch}
            onChange={setIndexSearch}
            onSearch={(q) => doSearch(q, setIndexOptions)}
            filterOption={false}
            placeholder="搜索指数代码/名称"
            loading={loading}
            options={indexOptions}
            style={{ flex: 1 }}
            notFoundContent={loading ? '搜索中...' : '暂无数据'}
          />
          <Button type="primary" onClick={handleAddIndex} disabled={!indexSearch.length}>确定</Button>
        </Space.Compact>
        {indexSecurity && (
          <div style={{ marginTop: 6, padding: '6px 10px', background: '#f0f5ff', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Tag color="purple">指数</Tag>
            <span style={{ fontWeight: 600 }}>{indexSecurity.code}</span>
            <span style={{ color: '#595959' }}>{indexSecurity.name}</span>
            <DeleteOutlined style={{ color: '#ff4d4f', cursor: 'pointer', marginLeft: 'auto' }} onClick={() => onIndexChange(null)} />
          </div>
        )}
      </div>

      {/* 候选资产 */}
      <div style={{ marginBottom: 8 }}>
        <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 4 }}>候选资产（可多选）</div>
        <Space.Compact style={{ width: '100%' }}>
          <Select
            mode="multiple"
            value={assetSearch}
            onChange={setAssetSearch}
            onSearch={(q) => doSearch(q, setAssetOptions)}
            filterOption={false}
            placeholder="搜索股票代码/名称"
            loading={loading}
            options={assetOptions}
            style={{ flex: 1 }}
            notFoundContent={loading ? '搜索中...' : '暂无数据'}
          />
          <Button type="primary" onClick={handleAddAssets} disabled={!assetSearch.length}>添加</Button>
        </Space.Compact>
      </div>

      <Card size="small" style={{ background: '#fafafa', marginBottom: 8 }}>
        <Table
          dataSource={[...assetSecurities, ...displayStocks]}
          columns={assetColumns}
          rowKey="scode"
          size="small"
          pagination={false}
          scroll={{ y: 140 }}
          locale={{ emptyText: '暂未添加候选资产' }}
        />
        <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #f0f0f0' }}>
          <Space>
            <Tooltip title={t('optionPricing.saveTemplate')}>
              <Button size="small" icon={<SaveOutlined />} onClick={handleSaveTemplate} loading={savingTemplate}>
                保存
              </Button>
            </Tooltip>
            <Tooltip title={t('optionPricing.templateManagement')}>
              <Button size="small" icon={<FileTextOutlined />} onClick={() => setDrawerVisible(true)}>
                加载模板
              </Button>
            </Tooltip>
          </Space>
        </div>
      </Card>

      <Drawer
        title="证券模板管理"
        placement="right"
        width={560}
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        forceRender
      >
        <ParamTemplate
          ref={templateRef}
          type={TEMPLATE_TYPE_DATA}
          columns={templateColumns}
          onApply={handleApplyTemplate}
          onSaving={setSavingTemplate}
          autoApplyFirst
        />
      </Drawer>
    </div>
  )
}
