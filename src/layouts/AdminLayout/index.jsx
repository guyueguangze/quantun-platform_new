import { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  Layout,
  Menu,
  Dropdown,
  Avatar,
  theme,
  ConfigProvider,
  Button,
  App,
  message,
} from 'antd'
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  DashboardOutlined,
  TeamOutlined,
  SettingOutlined,
  HomeOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { useUserStore, useAppStore } from '@/store'
import zhCN from 'antd/locale/zh_CN'
import enUS from 'antd/locale/en_US'
import './index.less'

const { Header, Sider, Content } = Layout

const AdminLayout = () => {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const { userInfo, clearUser } = useUserStore()
  const { language } = useAppStore()
  const { modal } = App.useApp()
  const [messageApi, messageContextHolder] = message.useMessage()

  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken()

  // 检查权限
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/login')
      return
    }

    // 检查是否是管理员 - 如果userInfo还未加载，先等待一下
    if (userInfo !== null && userInfo !== undefined) {
      if (userInfo.role !== 'ADMIN') {
        messageApi.open({
          type: 'error',
          content: '您没有权限访问后台管理',
        })
        navigate('/home')
      }
    } else {
      // userInfo可能还未加载，尝试从localStorage获取
      const savedUserInfo = localStorage.getItem('user-storage')
      if (savedUserInfo) {
        try {
          const parsed = JSON.parse(savedUserInfo)
          const storedUserInfo = parsed.state?.userInfo
          if (storedUserInfo && storedUserInfo.role !== 'ADMIN') {
            messageApi.open({
              type: 'error',
              content: '您没有权限访问后台管理',
            })
            navigate('/home')
          }
        } catch (e) {
          console.error('解析用户信息失败:', e)
        }
      }
    }
  }, [location.pathname, navigate, userInfo])

  // 菜单配置
  const menuItems = [
    {
      key: '/admin/users',
      icon: <TeamOutlined />,
      label: '用户管理',
    },
    {
      key: '/admin/dashboard',
      icon: <DashboardOutlined />,
      label: '数据统计',
    },
    {
      key: '/admin/config',
      icon: <SettingOutlined />,
      label: '系统设置',
    },
  ]

  // 用户下拉菜单
  const userMenuItems = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
    },
  ]

  const handleMenuClick = ({ key }) => {
    navigate(key)
  }

  const handleUserMenuClick = ({ key }) => {
    if (key === 'logout') {
      modal.confirm({
        title: '退出登录',
        content: '确定要退出登录吗？',
        okText: '确定',
        cancelText: '取消',
        onOk: () => {
          clearUser()
          localStorage.removeItem('token')
          localStorage.removeItem('userInfo')
          messageApi.open({
            type: 'success',
            content: '已退出登录',
          })
          navigate('/login')
        },
      })
    }
  }

  // 返回首页
  const goToHome = () => {
    navigate('/home')
  }

  // 获取当前选中的菜单项
  const getSelectedKeys = () => {
    return [location.pathname]
  }

  // 获取页面标题
  const getPageTitle = () => {
    const titleMap = {
      '/admin/users': '用户管理',
      '/admin/dashboard': '数据统计',
      '/admin/config': '系统设置',
      '/admin/system': '系统设置',
    }
    return titleMap[location.pathname] || '管理后台'
  }

  return (
    <ConfigProvider locale={language === 'zh-CN' ? zhCN : enUS}>
      {messageContextHolder}
      <Layout className="admin-layout">
        <Sider trigger={null} collapsible collapsed={collapsed} theme="dark">
          <div className="logo" onClick={goToHome}>
            <div className="logo-icon">Q</div>
            {!collapsed && <span>量子计算平台</span>}
          </div>
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={getSelectedKeys()}
            items={menuItems}
            onClick={handleMenuClick}
          />
        </Sider>
        <Layout>
          <Header
            className="admin-header"
            style={{
              padding: '0 24px',
              background: colorBgContainer,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div className="header-left">
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                style={{
                  fontSize: '16px',
                  width: 64,
                  height: 64,
                }}
              />
              <span className="page-title">{getPageTitle()}</span>
            </div>
            <div className="header-right">
              <Button
                type="text"
                icon={<HomeOutlined />}
                onClick={goToHome}
                style={{ marginRight: 16 }}
              >
                返回首页
              </Button>
              <Dropdown
                menu={{
                  items: userMenuItems,
                  onClick: handleUserMenuClick,
                }}
              >
                <div className="user-info">
                  <Avatar icon={<UserOutlined />} />
                  <span style={{ marginLeft: 8 }}>
                    {userInfo?.username || '管理员'}
                  </span>
                </div>
              </Dropdown>
            </div>
          </Header>
          <Content
            style={{
              margin: '24px 16px',
              padding: 24,
              minHeight: 'calc(100vh - 112px)',
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  )
}

export default AdminLayout
