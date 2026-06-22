import { useState, useEffect } from 'react'
import { Card, Row, Col, Table, Tag, Statistic } from 'antd'
import {
  UserOutlined,
  UserAddOutlined,
  OrderedListOutlined,
  LoadingOutlined,
  PieChartOutlined,
} from '@ant-design/icons'
import { getStats, getRecentActivities } from '@/api/admin'
import './index.less'

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalTasks: 0,
    runningTasks: 0,
  })
  const [recentActivities, setRecentActivities] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadStats()
    loadRecentActivities()
  }, [])

  const loadStats = async () => {
    try {
      const response = await getStats()
      if (response) {
        setStats({
          totalUsers: response.totalUsers || 0,
          activeUsers: response.activeUsers || 0,
          totalTasks: response.totalTasks || 0,
          runningTasks: response.runningTasks || 0,
        })
      } else {
        // 模拟数据（如果API未实现）
        setStats({
          totalUsers: 156,
          activeUsers: 89,
          totalTasks: 342,
          runningTasks: 12,
        })
      }
    } catch (error) {
      console.error('获取统计数据失败:', error)
      // 模拟数据
      setStats({
        totalUsers: 156,
        activeUsers: 89,
        totalTasks: 342,
        runningTasks: 12,
      })
    }
  }

  const loadRecentActivities = async () => {
    setLoading(true)
    try {
      const response = await getRecentActivities()
      if (response && Array.isArray(response)) {
        setRecentActivities(response)
      } else {
        // 模拟数据
        setRecentActivities([
          {
            key: '1',
            time: '2024-01-15 10:30:00',
            user: 'admin',
            action: '创建了新用户: testuser',
            status: 'success',
          },
          {
            key: '2',
            time: '2024-01-15 09:15:00',
            user: 'user001',
            action: '启动了量子计算任务',
            status: 'success',
          },
          {
            key: '3',
            time: '2024-01-15 08:45:00',
            user: 'user002',
            action: '登录系统',
            status: 'success',
          },
        ])
      }
    } catch (error) {
      console.error('获取最近活动失败:', error)
      // 模拟数据
      setRecentActivities([
        {
          key: '1',
          time: '2024-01-15 10:30:00',
          user: 'admin',
          action: '创建了新用户: testuser',
          status: 'success',
        },
        {
          key: '2',
          time: '2024-01-15 09:15:00',
          user: 'user001',
          action: '启动了量子计算任务',
          status: 'success',
        },
        {
          key: '3',
          time: '2024-01-15 08:45:00',
          user: 'user002',
          action: '登录系统',
          status: 'success',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const activityColumns = [
    {
      title: '时间',
      dataIndex: 'time',
      key: 'time',
      width: 180,
    },
    {
      title: '用户',
      dataIndex: 'user',
      key: 'user',
      width: 120,
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Tag color={status === 'success' ? 'success' : 'error'}>
          {status === 'success' ? '成功' : '失败'}
        </Tag>
      ),
    },
  ]

  return (
    <div className="dashboard">
      {/* 统计卡片 */}
      <div className="stats-cards">
        <Row gutter={20}>
          <Col span={6}>
            <Card className="stat-card">
              <div className="stat-content">
                <div className="stat-icon user-icon">
                  <UserOutlined style={{ fontSize: 24, color: '#fff' }} />
                </div>
                <div className="stat-info">
                  <Statistic
                    title="总用户数"
                    value={stats.totalUsers}
                    valueStyle={{ fontSize: 28, fontWeight: 'bold' }}
                  />
                </div>
              </div>
            </Card>
          </Col>
          <Col span={6}>
            <Card className="stat-card">
              <div className="stat-content">
                <div className="stat-icon active-icon">
                  <UserAddOutlined style={{ fontSize: 24, color: '#fff' }} />
                </div>
                <div className="stat-info">
                  <Statistic
                    title="活跃用户"
                    value={stats.activeUsers}
                    valueStyle={{ fontSize: 28, fontWeight: 'bold' }}
                  />
                </div>
              </div>
            </Card>
          </Col>
          <Col span={6}>
            <Card className="stat-card">
              <div className="stat-content">
                <div className="stat-icon task-icon">
                  <OrderedListOutlined
                    style={{ fontSize: 24, color: '#fff' }}
                  />
                </div>
                <div className="stat-info">
                  <Statistic
                    title="总任务数"
                    value={stats.totalTasks}
                    valueStyle={{ fontSize: 28, fontWeight: 'bold' }}
                  />
                </div>
              </div>
            </Card>
          </Col>
          <Col span={6}>
            <Card className="stat-card">
              <div className="stat-content">
                <div className="stat-icon running-icon">
                  <LoadingOutlined style={{ fontSize: 24, color: '#fff' }} />
                </div>
                <div className="stat-info">
                  <Statistic
                    title="运行中任务"
                    value={stats.runningTasks}
                    valueStyle={{ fontSize: 28, fontWeight: 'bold' }}
                  />
                </div>
              </div>
            </Card>
          </Col>
        </Row>
      </div>

      {/* 图表区域 */}
      <div className="charts-section">
        <Row gutter={20}>
          <Col span={12}>
            <Card title="用户增长趋势">
              <div className="chart-container">
                <div className="chart-placeholder">
                  <PieChartOutlined style={{ fontSize: 48, color: '#999' }} />
                  <p>用户增长趋势图表</p>
                  <small>图表功能开发中...</small>
                </div>
              </div>
            </Card>
          </Col>
          <Col span={12}>
            <Card title="任务执行统计">
              <div className="chart-container">
                <div className="chart-placeholder">
                  <PieChartOutlined style={{ fontSize: 48, color: '#999' }} />
                  <p>任务执行统计图表</p>
                  <small>图表功能开发中...</small>
                </div>
              </div>
            </Card>
          </Col>
        </Row>
      </div>

      {/* 最近活动 */}
      <div className="recent-activities">
        <Card title="最近活动">
          <Table
            columns={activityColumns}
            dataSource={recentActivities}
            pagination={false}
            loading={loading}
            size="middle"
          />
        </Card>
      </div>
    </div>
  )
}

export default Dashboard
