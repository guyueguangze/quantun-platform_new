import { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  Dropdown,
  Avatar,
  theme,
  ConfigProvider,
  Button,
  App,
  message,
} from 'antd'
import {
  ExperimentOutlined,
  BarChartOutlined,
  DollarOutlined,
  DatabaseOutlined,
  UserOutlined,
  LogoutOutlined,
  GlobalOutlined,
  UnorderedListOutlined,
  SettingOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { useUserStore, useAppStore } from '@/store'
import zhCN from 'antd/locale/zh_CN'
import enUS from 'antd/locale/en_US'
import './index.less'

const MainLayout = () => {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { userInfo, clearUser } = useUserStore()
  const { language, setLanguage } = useAppStore()
  const { modal } = App.useApp()
  const [messageApi, messageContextHolder] = message.useMessage()
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  const {
    token: { colorBgContainer },
  } = theme.useToken()

  // 检查登录状态
  useEffect(() => {
    const token = localStorage.getItem('token')
    setIsLoggedIn(!!token)
  }, [location.pathname])

  // 语言切换
  const toggleLanguage = () => {
    const newLang = language === 'zh-CN' ? 'en-US' : 'zh-CN'
    setLanguage(newLang)
    i18n.changeLanguage(newLang)
    localStorage.setItem('language', newLang)
  }

  // 退出登录
  const handleLogout = () => {
    modal.confirm({
      title: t('user.logoutTitle') || '退出登录',
      content: t('user.logoutConfirm') || '确定要退出登录吗？',
      okText: t('common.confirm') || '确定',
      cancelText: t('common.cancel') || '取消',
      onOk: () => {
        clearUser()
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        messageApi.open({
          type: 'success',
          content: t('user.logoutSuccess') || '退出成功',
        })
        setIsLoggedIn(false)
        navigate('/login')
      },
    })
  }

  // 用户下拉菜单
  const userMenuItems = [
    {
      key: 'task',
      icon: <UnorderedListOutlined />,
      label: t('menu.taskManage'),
    },
    ...(userInfo?.role === 'ADMIN'
      ? [
          {
            key: 'admin',
            icon: <SettingOutlined />,
            label: '后台管理',
          },
        ]
      : []),
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: t('user.logout'),
      danger: true,
    },
  ]

  const handleUserMenuClick = ({ key }) => {
    if (key === 'logout') {
      handleLogout()
    } else if (key === 'task') {
      navigate('/task-manage')
    } else if (key === 'admin') {
      // 确保跳转到后台管理
      console.log('跳转到后台管理')
      navigate('/admin/users', { replace: false })
    }
  }

  // 导航到不同页面
  const goToQuantumCircuit = () => {
    navigate('/QuantumCode')
  }

  const goToQuantumBenchmark = () => {
    navigate('/QuantumBenchmark')
  }

  const goToStockDataImport = () => {
    navigate('/stock-data-import')
  }

  const goToQuantumFinance = () => {
    navigate('/quantum-finance')
  }

  const goToLogin = () => {
    navigate('/login')
  }

  const goToRegister = () => {
    navigate('/register')
  }

  const goToHome = () => {
    navigate('/')
  }

  return (
    <ConfigProvider locale={language === 'zh-CN' ? zhCN : enUS}>
      {messageContextHolder}
      <div className="main-layout">
        {/* 顶部导航栏 */}
        <div className="top-bar">
          {/* 左侧品牌区域 */}
          <div className="brand-section" onClick={goToHome}>
            <div className="logo-container">
              <div className="quantum-logo">
                <div className="quantum-circle"></div>
                <div className="quantum-circle"></div>
                <div className="quantum-circle"></div>
                <div className="quantum-particles">
                  <div className="particle"></div>
                  <div className="particle"></div>
                  <div className="particle"></div>
                </div>
              </div>
            </div>
            <div className="brand-text">
              <h1 className="platform-name">{t('platformName')}</h1>
              <p className="platform-subtitle">Quantum Financial Platform</p>
            </div>
          </div>

          {/* 中间导航菜单 */}
          <div className="nav-menu">
            <div className="nav-item" onClick={goToQuantumCircuit}>
              <ExperimentOutlined />
              <span>{t('menu.quantumCircuit')}</span>
            </div>
            <div className="nav-item" onClick={goToQuantumBenchmark}>
              <BarChartOutlined />
              <span>生成测速</span>
            </div>
            <div className="nav-item" onClick={goToStockDataImport}>
              <DatabaseOutlined />
              <span>股票数据导入</span>
            </div>
            {/* <div className="nav-item" onClick={goToQuantumFinance}>
              <DollarOutlined />
              <span>量子金融算法</span>
            </div> */}
          </div>

          {/* 右侧功能区域 */}
          <div className="function-section">
            {/* 语言切换 */}
            <div className="language-switcher">
              <Button
                type="text"
                icon={<GlobalOutlined />}
                onClick={toggleLanguage}
                className="language-btn"
              >
                <span>{language === 'zh-CN' ? '中文' : 'English'}</span>
              </Button>
            </div>

            {/* 用户信息或登录注册 */}
            {isLoggedIn ? (
              <div className="user-section">
                <Dropdown
                  menu={{
                    items: userMenuItems,
                    onClick: handleUserMenuClick,
                  }}
                  trigger={['click']}
                >
                  <div className="user-info">
                    <div className="avatar">
                      <Avatar icon={<UserOutlined />} />
                      <div className="status-indicator"></div>
                    </div>
                    <div className="user-details">
                      <span className="username">
                        {userInfo?.username || 'User'}
                      </span>
                      <span className="user-role">
                        {userInfo?.role || '用户'}
                      </span>
                    </div>
                  </div>
                </Dropdown>
              </div>
            ) : (
              <div className="auth-section">
                <div className="auth-buttons">
                  <div className="auth-container">
                    <span className="text-btn login-btn" onClick={goToLogin}>
                      {t('user.login')}
                    </span>
                    <div className="divider"></div>
                    <span
                      className="text-btn register-btn"
                      onClick={goToRegister}
                    >
                      {t('user.register')}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 主内容区域 */}
        <div className="main-content" style={{ background: colorBgContainer }}>
          <Outlet />
        </div>
      </div>
    </ConfigProvider>
  )
}

export default MainLayout
