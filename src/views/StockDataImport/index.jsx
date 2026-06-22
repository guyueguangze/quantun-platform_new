import { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Col,
  DatePicker,
  Form,
  Input,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from 'antd'
import {
  CloudDownloadOutlined,
  DatabaseOutlined,
  FileSearchOutlined,
  HistoryOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import {
  getStockDataStatus,
  getStockImportJobs,
  getStockSecurities,
  importSelectedStocks,
} from '@/api'
import './index.less'

const { Title, Text, Paragraph } = Typography

const DATA_TARGETS = [
  { label: 'MySQL 算法共用表', value: 'mysql' },
  { label: 'Qlib 数据集', value: 'qlib' },
]

export default function StockDataImport() {
  const [form] = Form.useForm()
  const [messageApi, contextHolder] = message.useMessage()
  const [status, setStatus] = useState({})
  const [rows, setRows] = useState([])
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(false)
  const [importing, setImporting] = useState(false)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  })

  const selectedRows = useMemo(
    () => rows.filter((row) => selectedRowKeys.includes(row.tsCode)),
    [rows, selectedRowKeys]
  )

  const loadStatus = async () => {
    const result = await getStockDataStatus()
    setStatus(result || {})
  }

  const loadJobs = async () => {
    const result = await getStockImportJobs({ limit: 10 })
    setJobs(Array.isArray(result) ? result : [])
  }

  const loadSecurities = async (page = pagination.current, pageSize = pagination.pageSize) => {
    const values = form.getFieldsValue()
    setLoading(true)
    try {
      const result = await getStockSecurities({
        keyword: values.keyword,
        market: values.market,
        tradeDate: values.tradeDate ? values.tradeDate.format('YYYYMMDD') : undefined,
        pageNo: page,
        pageSize,
      })
      setRows(result?.records || [])
      setPagination({
        current: result?.pageNo || page,
        pageSize: result?.pageSize || pageSize,
        total: result?.total || 0,
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    form.setFieldsValue({
      market: 'all',
      keyword: '',
      tradeDate: dayjs(),
      targets: ['mysql'],
      duplicateStrategy: 'update',
    })
    loadStatus()
    loadJobs()
    loadSecurities(1, 20)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSearch = () => {
    setSelectedRowKeys([])
    loadSecurities(1, pagination.pageSize)
  }

  const handleImport = async () => {
    const values = form.getFieldsValue()
    if (!selectedRowKeys.length) {
      messageApi.warning('请先选择需要导入的股票')
      return
    }
    if (!values.targets?.length) {
      messageApi.warning('请至少选择一个导入目标')
      return
    }

    setImporting(true)
    try {
      const result = await importSelectedStocks({
        source: 'tushare',
        targets: values.targets,
        symbols: selectedRowKeys,
        tradeDate: values.tradeDate ? values.tradeDate.format('YYYYMMDD') : undefined,
        duplicateStrategy: values.duplicateStrategy,
      })
      const mysql = result?.mysql || {}
      messageApi.success(
        `导入完成：新增 ${mysql.inserted || 0}，更新 ${mysql.updated || 0}，跳过 ${mysql.skipped || 0}`
      )
      setSelectedRowKeys([])
      await loadSecurities(pagination.current, pagination.pageSize)
      await loadJobs()
    } finally {
      setImporting(false)
    }
  }

  const columns = [
    {
      title: '股票代码',
      dataIndex: 'tsCode',
      width: 120,
      fixed: 'left',
      render: (value) => <Text strong>{value}</Text>,
    },
    { title: '股票名称', dataIndex: 'name', width: 130 },
    {
      title: '市场',
      dataIndex: 'market',
      width: 90,
      render: (value) => <Tag color={value === 'SH' ? 'red' : 'cyan'}>{value || '-'}</Tag>,
    },
    { title: '上市日期', dataIndex: 'listDate', width: 110 },
    { title: '最新交易日', dataIndex: 'latestTradeDate', width: 120 },
    { title: '收盘价', dataIndex: 'close', width: 100 },
    {
      title: '导入状态',
      dataIndex: 'imported',
      width: 100,
      render: (value) => (
        <Tag color={value ? 'success' : 'default'}>{value ? '已在算法表' : '未导入'}</Tag>
      ),
    },
    {
      title: '来源',
      dataIndex: 'source',
      width: 90,
      render: () => <Tag color="blue">Tushare</Tag>,
    },
  ]

  const jobColumns = [
    { title: '任务编号', dataIndex: 'jobId', width: 220 },
    {
      title: '目标',
      dataIndex: 'target',
      width: 120,
      render: (value) => <Tag color={value === 'qlib' ? 'green' : 'blue'}>{value || '-'}</Tag>,
    },
    { title: '目标表/路径', dataIndex: 'targetTable', width: 220 },
    { title: '请求数', dataIndex: 'requestedRows', width: 80 },
    { title: '处理数', dataIndex: 'importedRows', width: 80 },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
      render: (value) => <Tag color={value === 'SUCCESS' ? 'success' : 'warning'}>{value}</Tag>,
    },
    { title: '时间', dataIndex: 'createTime', width: 170 },
  ]

  return (
    <div className="stock-data-import-page">
      {contextHolder}

      <div className="stock-import-header">
        <div>
          <Title level={2}>股票数据导入</Title>
          <Paragraph>
            从 Tushare 获取股票列表，选择股票后写入算法共用 MySQL 表，也可以同时生成 Qlib 数据集。
          </Paragraph>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={() => loadSecurities()}>
            刷新列表
          </Button>
          <Button
            type="primary"
            icon={<CloudDownloadOutlined />}
            onClick={handleImport}
            loading={importing}
          >
            导入选中股票
          </Button>
        </Space>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={7}>
          <Card className="source-card" bordered={false}>
            <div className="section-heading">
              <DatabaseOutlined />
              <span>数据接入状态</span>
            </div>
            <div className="source-status">
              <Tag color={status.tushareConfigured ? 'success' : 'warning'}>
                Tushare {status.tushareConfigured ? '已配置' : '未配置'}
              </Tag>
              <Tag color={status.mysqlConnected ? 'success' : 'error'}>
                MySQL {status.mysqlConnected ? '已连接' : '未连接'}
              </Tag>
              <Tag color={status.qlibExportEnabled ? 'success' : 'default'}>
                Qlib 数据集导出
              </Tag>
              {status.qlibExportPath && <Text type="secondary">{status.qlibExportPath}</Text>}
            </div>

            <Form
              className="filter-form"
              layout="vertical"
              form={form}
              onFinish={handleSearch}
            >
              <Form.Item label="市场" name="market">
                <Select
                  options={[
                    { value: 'all', label: '全部市场' },
                    { value: 'SH', label: '上海证券交易所' },
                    { value: 'SZ', label: '深圳证券交易所' },
                  ]}
                />
              </Form.Item>
              <Form.Item label="代码/名称" name="keyword">
                <Input placeholder="输入股票代码或名称" allowClear />
              </Form.Item>
              <Form.Item label="交易日期" name="tradeDate">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item label="导入目标" name="targets">
                <Checkbox.Group options={DATA_TARGETS} />
              </Form.Item>
              <Form.Item label="重复数据处理" name="duplicateStrategy">
                <Select
                  options={[
                    { value: 'update', label: '已存在则更新' },
                    { value: 'skip', label: '已存在则跳过' },
                  ]}
                />
              </Form.Item>
              <Button type="primary" htmlType="submit" icon={<FileSearchOutlined />} block>
                查询股票
              </Button>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={17}>
          <Row gutter={[16, 16]}>
            <Col xs={24} md={8}>
              <Card bordered={false} className="metric-card">
                <Statistic title="股票总数" value={pagination.total} />
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card bordered={false} className="metric-card">
                <Statistic title="当前已选" value={selectedRowKeys.length} />
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card bordered={false} className="metric-card">
                <Statistic title="导入目标" value={form.getFieldValue('targets')?.join(' + ') || 'mysql'} />
              </Card>
            </Col>
          </Row>

          <Card className="preview-card" bordered={false}>
            <div className="section-heading table-heading">
              <FileSearchOutlined />
              <span>Tushare 股票列表</span>
              <Text type="secondary">导入 MySQL 后可被现有算法搜索接口查询到</Text>
            </div>

            {selectedRows.length > 0 && (
              <Alert
                className="selection-alert"
                type="info"
                showIcon
                message={`已选择 ${selectedRows.length} 只股票，可导入 dm_bsc_security / dm_bsc_equityquote 或生成 Qlib 数据集`}
              />
            )}

            <Table
              rowKey="tsCode"
              columns={columns}
              dataSource={rows}
              loading={loading}
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys,
              }}
              size="small"
              pagination={{
                current: pagination.current,
                pageSize: pagination.pageSize,
                total: pagination.total,
                showSizeChanger: true,
                onChange: (page, pageSize) => loadSecurities(page, pageSize),
              }}
              scroll={{ x: 900 }}
            />
          </Card>
        </Col>
      </Row>

      <Card className="jobs-card" bordered={false}>
        <div className="section-heading table-heading">
          <HistoryOutlined />
          <span>导入记录</span>
          <Button size="small" icon={<ReloadOutlined />} onClick={loadJobs}>
            刷新
          </Button>
        </div>
        <Table
          rowKey="jobId"
          columns={jobColumns}
          dataSource={jobs}
          size="small"
          pagination={false}
          scroll={{ x: 900 }}
        />
      </Card>
    </div>
  )
}
