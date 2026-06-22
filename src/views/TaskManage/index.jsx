import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Card,
  Table,
  Form,
  Select,
  Button,
  message,
  Modal,
  Space,
  Typography,
} from 'antd'
import { SearchOutlined, EyeOutlined, StopOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { queryRecord, terminateRecord } from '@/api/quantum'
import ResultDialog from './ResultDialog'
import logoImg from '@/assets/logo.png'
import './index.less'

const { Title, Text } = Typography
const { Option } = Select

const COLOR_MAP = {
  1: '#F4722E', // 执行中 - 橙色
  2: '#37C360', // 已完成 - 绿色
  3: '#FF4141', // 失败 - 红色
  4: '#bbb', // 已终止 - 灰色
}

const TaskManage = () => {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [form] = Form.useForm()
  const [messageApi, messageContextHolder] = message.useMessage()
  const [loading, setLoading] = useState(false)
  const [dataSource, setDataSource] = useState([])
  const [resultDialogVisible, setResultDialogVisible] = useState(false)
  const [currentTask, setCurrentTask] = useState(null)

  // 应用选项
  const applicationOptions = [
    { value: '1', label: t('busi.euroOptVal') },
    { value: '2', label: t('busi.portfolioOptimization') },
    { value: '3', label: t('busi.volumeReversal') },
    { value: '4', label: t('busi.dimensionalityReduction') },
    { value: '5', label: t('algorithms.indexTracking') },
  ]

  // 状态选项
  const statusOptions = [
    { value: '1', label: t('taskPage.executing') },
    { value: '2', label: t('taskPage.finished') },
    { value: '3', label: t('taskPage.failed') },
    { value: '4', label: t('taskPage.ternimated') },
  ]

  // 表格列定义
  const columns = [
    {
      title: t('table.number'),
      dataIndex: 'index',
      key: 'index',
      width: 60,
    },
    {
      title: t('taskPage.applicationName'),
      dataIndex: 'applicationName',
      key: 'applicationName',
      width: 120,
    },
    {
      title: t('table.createTime'),
      dataIndex: 'createTime',
      key: 'createTime',
      width: 150,
    },
    {
      title: t('table.completeTime'),
      dataIndex: 'finishTime',
      key: 'finishTime',
      width: 150,
    },
    {
      title: t('taskPage.calcEnd'),
      dataIndex: 'calcModel',
      key: 'calcModel',
      width: 120,
    },
    {
      title: t('taskPage.taskStatus'),
      dataIndex: 'stateDesc',
      key: 'stateDesc',
      width: 100,
      render: (text, record) => (
        <span style={{ color: COLOR_MAP[record.state] }}>{text}</span>
      ),
    },
    {
      title: t('table.operation'),
      key: 'action',
      width: 100,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          {record.state === 1 && (
            <Button
              type="link"
              size="small"
              icon={<StopOutlined />}
              onClick={() => handleTerminate(record)}
            >
              {t('taskPage.terminate')}
            </Button>
          )}
          {record.state === 2 && (
            <Button
              type="link"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            >
              {t('taskPage.view')}
            </Button>
          )}
        </Space>
      ),
    },
  ]

  // 搜索任务 - 从表单获取参数
  const handleSearch = async () => {
    const values = form.getFieldsValue()
    console.log('Form values:', values)
    const params = {
      applicationId: values.app || '',
      state: values.state || '',
    }
    console.log('Search params:', params)
    await handleSearchWithParams(params)
  }

  // 搜索任务 - 指定参数
  const handleSearchWithParams = async (params) => {
    setLoading(true)
    try {
      console.log('开始搜索，参数:', params)
      const response = await queryRecord(params)
      console.log('搜索响应:', response)

      // 处理可能的响应格式
      let recordList = []

      if (Array.isArray(response)) {
        recordList = response
      } else if (response && Array.isArray(response.records)) {
        recordList = response.records
      } else if (response && Array.isArray(response.data)) {
        recordList = response.data
      } else if (typeof response === 'object' && response !== null) {
        console.warn('响应格式不为数组或包含数组字段:', response)
        recordList = []
      }

      if (recordList && recordList.length > 0) {
        const data = recordList.map((item, index) => ({
          ...item,
          index: index + 1,
          key: item.id || index,
        }))
        console.log('处理后的数据:', data)
        setDataSource(data)
        messageApi.open({
          type: 'success',
          content: `找到 ${data.length} 条任务`,
        })
      } else {
        console.log('未找到任务')
        setDataSource([])
        messageApi.open({
          type: 'info',
          content: t('home.noData'),
        })
      }
    } catch (error) {
      console.error('查询任务失败:', error)
      messageApi.open({
        type: 'error',
        content: t('taskPage.queryFailed'),
      })
      setDataSource([])
    } finally {
      setLoading(false)
    }
  }

  // 终止任务
  const handleTerminate = (record) => {
    Modal.confirm({
      title: t('taskPage.terminate'),
      content: t('taskPage.terminateConfirm', { name: record.applicationName }),
      okText: t('common.confirm'),
      cancelText: t('common.cancel'),
      onOk: async () => {
        try {
          await terminateRecord({ requestId: record.requestId })
          messageApi.open({
            type: 'success',
            content: t('taskPage.ternimated'),
          })
          handleSearch()
        } catch (error) {
          console.error('终止任务失败:', error)
          messageApi.open({
            type: 'error',
            content: t('taskPage.terminateFailed'),
          })
        }
      },
    })
  }

  // 查看结果
  const handleView = (record) => {
    setCurrentTask(record)
    setResultDialogVisible(true)
  }

  // 返回首页
  const handleBackToHome = () => {
    navigate('/home')
  }

  // 初始化
  useEffect(() => {
    // 检查URL参数
    const app = searchParams.get('app')
    if (app) {
      form.setFieldsValue({ app })
      // 如果指定了应用，直接搜索
      const params = {
        applicationId: app,
        state: '',
      }
      handleSearchWithParams(params)
    } else {
      // 否则加载所有任务
      handleSearch()
    }
  }, [form, searchParams])
  useEffect(() => {
    console.log('dataSource', dataSource)
  }, [dataSource])

  return (
    <div className="task-manage">
      {messageContextHolder}
      {/* 标题栏 */}
      <div className="task-header">
        <div className="header-content">
          <div className="header-left" onClick={handleBackToHome}>
            <img
              src={logoImg}
              alt="logo"
              style={{ width: 26, height: 26, marginRight: 8 }}
            />
            <Text strong style={{ fontSize: 18 }}>
              {t('platformName')}
            </Text>
          </div>
          <div className="header-right">
            <Text style={{ fontSize: 18 }}>{t('home.algorthmCate')}</Text>
          </div>
        </div>
      </div>

      {/* 主内容区域 */}
      <div className="task-content">
        <div className="auto-width">
          {/* 搜索表单 */}
          <Card style={{ marginTop: 30 }}>
            <Form form={form} layout="inline">
              <Form.Item label={t('application')} name="app">
                <Select
                  placeholder={t('form.placeholder.choose')}
                  style={{ width: 200 }}
                  allowClear
                >
                  {applicationOptions.map((option) => (
                    <Option key={option.value} value={option.value}>
                      {option.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item label={t('taskPage.taskStatus')} name="state">
                <Select
                  placeholder={t('form.placeholder.choose')}
                  style={{ width: 200 }}
                  allowClear
                >
                  {statusOptions.map((option) => (
                    <Option key={option.value} value={option.value}>
                      {option.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={handleSearch}
                >
                  {t('form.btn.search')}
                </Button>
              </Form.Item>
            </Form>
          </Card>

          {/* 任务列表 */}
          <Card style={{ marginTop: 20, height: 'calc(100vh - 280px)' }}>
            <Table
              columns={columns}
              dataSource={dataSource}
              loading={loading}
              scroll={{ x: 800 }}
              rowKey={(record, index) => record.id}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showTotal: (total) => t('table.total', { total }),
              }}
            />
          </Card>
        </div>
      </div>

      {/* 结果对话框 */}
      <ResultDialog
        open={resultDialogVisible}
        onClose={() => setResultDialogVisible(false)}
        task={currentTask}
      />
    </div>
  )
}

export default TaskManage
