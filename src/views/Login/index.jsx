import { useState, useEffect } from 'react'
import { Form, Input, Button, Checkbox, message } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { login, register } from '@/api'
import { useUserStore } from '@/store'
import './index.less'

const Login = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [messageApi, messageContextHolder] = message.useMessage()
  const [activeTab, setActiveTab] = useState('login')
  const [loginLoading, setLoginLoading] = useState(false)
  const [registerLoading, setRegisterLoading] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [agreeTerms, setAgreeTerms] = useState(false)
  const { setUserInfo, setToken } = useUserStore()
  const [loginForm] = Form.useForm()
  const [registerForm] = Form.useForm()

  // 保存登录信息
  const saveLoginInfo = (username, password) => {
    if (rememberMe) {
      const loginInfo = { username, password, rememberMe: true }
      localStorage.setItem('rememberedLogin', JSON.stringify(loginInfo))
    } else {
      localStorage.removeItem('rememberedLogin')
    }
  }

  // 恢复登录信息
  const restoreLoginInfo = () => {
    try {
      const savedInfo = localStorage.getItem('rememberedLogin')
      if (savedInfo) {
        const loginInfo = JSON.parse(savedInfo)
        if (loginInfo.username && loginInfo.password) {
          loginForm.setFieldsValue({
            username: loginInfo.username,
            password: loginInfo.password,
          })
          setRememberMe(loginInfo.rememberMe || false)
        }
      }
    } catch (error) {
      console.error('恢复登录信息失败:', error)
      localStorage.removeItem('rememberedLogin')
    }
  }

  // 页面加载时恢复登录信息
  useEffect(() => {
    restoreLoginInfo()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleLogin = async (values) => {
    setLoginLoading(true)
    try {
      const data = await login(values)
      console.log('登录返回数据:', data)

      // 后端返回格式: {returnCode: 0, result: {token, user}}
      if (data) {
        messageApi.open({
          type: 'success',
          content: '登录成功',
        })

        const { token, user } = data
        if (token) {
          saveLoginInfo(values.username, values.password)
          messageApi.open({
            type: 'success',
            content: t('login.loginSuccess'),
          })
          setToken(token)
          setUserInfo(user || { username: values.username })
          // 登录成功后跳转到首页
          navigate('/')
        } else {
          messageApi.open({
            type: 'error',
            content: t('login.loginFailed'),
          })
        }
      } else {
        messageApi.open({
          type: 'error',
          content: data?.errorMessage || t('login.loginFailed'),
        })
      }
    } catch (error) {
      console.error('Login error:', error)
      messageApi.open({
        type: 'error',
        content: t('login.loginFailed'),
      })
    } finally {
      setLoginLoading(false)
    }
  }

  const handleRegister = async (values) => {
    if (!agreeTerms) {
      messageApi.open({
        type: 'warning',
        content: t('login.agreeTermsWarning'),
      })
      return
    }

    setRegisterLoading(true)
    try {
      const data = await register(values)
      console.log('注册返回数据:', data)

      // 后端返回格式: {returnCode: 0, result: {...}}
      if (data && data.returnCode === 0) {
        messageApi.open({
          type: 'success',
          content: t('login.registerSuccess'),
        })
        setActiveTab('login')
        registerForm.resetFields()
        localStorage.removeItem('rememberedLogin')
      } else {
        messageApi.open({
          type: 'error',
          content: data?.errorMessage || t('login.registerFailed'),
        })
      }
    } catch (error) {
      console.error('Register error:', error)
      messageApi.open({
        type: 'error',
        content: t('login.registerFailed'),
      })
    } finally {
      setRegisterLoading(false)
    }
  }

  const switchTab = (tab) => {
    setActiveTab(tab)
    setTimeout(() => {
      if (tab === 'login') {
        loginForm.resetFields()
      } else {
        registerForm.resetFields()
      }
    }, 0)
  }

  return (
    <div className="login-container">
      {messageContextHolder}
      {/* 背景动画 */}
      <div className="background-animation">
        <div className="quantum-particles"></div>
        <div className="quantum-particles"></div>
        <div className="quantum-particles"></div>
      </div>

      {/* 主要内容区域 */}
      <div className="login-content">
        {/* 左侧品牌区域 */}
        <div className="brand-section">
          <div className="brand-content">
            <div className="logo-container">
              <div className="quantum-logo">
                <div className="quantum-circle"></div>
                <div className="quantum-circle"></div>
                <div className="quantum-circle"></div>
              </div>
            </div>
            <h1 className="brand-title">{t('login.platformTitle')}</h1>
            <p className="brand-subtitle">{t('login.platformSubtitle')}</p>
            <div className="brand-features">
              <div className="feature-item">
                <span className="feature-icon">💻</span>
                <span>{t('login.feature1')}</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">📊</span>
                <span>{t('login.feature2')}</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🛡️</span>
                <span>{t('login.feature3')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 右侧表单区域 */}
        <div className="form-section">
          <div className="form-container">
            {/* 切换标签 */}
            <div className="form-tabs">
              <div
                className={`tab-item ${activeTab === 'login' ? 'active' : ''}`}
                onClick={() => switchTab('login')}
              >
                {t('user.login')}
              </div>
              <div
                className={`tab-item ${
                  activeTab === 'register' ? 'active' : ''
                }`}
                onClick={() => switchTab('register')}
              >
                {t('user.register')}
              </div>
              <div
                className="tab-indicator"
                style={{ left: activeTab === 'login' ? '0%' : '50%' }}
              ></div>
            </div>

            {/* 登录表单 */}
            {activeTab === 'login' && (
              <div className="form-content">
                <h2 className="form-title">{t('login.welcomeBack')}</h2>
                <p className="form-subtitle">{t('login.loginSubtitle')}</p>

                <Form
                  form={loginForm}
                  name="login"
                  onFinish={handleLogin}
                  autoComplete="off"
                  className="login-form"
                >
                  <Form.Item
                    name="username"
                    rules={[
                      { required: true, message: t('login.usernameRequired') },
                      { min: 3, max: 20, message: t('login.usernameLength') },
                    ]}
                  >
                    <Input
                      prefix={<UserOutlined />}
                      placeholder={t('login.usernamePlaceholder')}
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item
                    name="password"
                    rules={[
                      { required: true, message: t('login.passwordRequired') },
                      { min: 6, message: t('login.passwordLength') },
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder={t('login.passwordPlaceholder')}
                      size="large"
                    />
                  </Form.Item>

                  <div className="form-options">
                    <Checkbox
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    >
                      {t('login.rememberMe')}
                    </Checkbox>
                    <a href="#" className="forgot-password">
                      {t('login.forgotPassword')}
                    </a>
                  </div>

                  <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    className="submit-btn"
                    loading={loginLoading}
                    block
                  >
                    {loginLoading ? t('login.loggingIn') : t('user.login')}
                  </Button>
                </Form>
              </div>
            )}

            {/* 注册表单 */}
            {activeTab === 'register' && (
              <div className="form-content">
                <h2 className="form-title">{t('login.createAccount')}</h2>
                <p className="form-subtitle">{t('login.registerSubtitle')}</p>

                <Form
                  form={registerForm}
                  name="register"
                  onFinish={handleRegister}
                  autoComplete="off"
                  className="register-form"
                >
                  <Form.Item
                    name="username"
                    rules={[
                      { required: true, message: t('login.usernameRequired') },
                      { min: 3, max: 20, message: t('login.usernameLength') },
                    ]}
                  >
                    <Input
                      prefix={<UserOutlined />}
                      placeholder={t('login.usernamePlaceholder')}
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item
                    name="email"
                    rules={[
                      { required: true, message: t('login.emailRequired') },
                      { type: 'email', message: t('login.emailInvalid') },
                    ]}
                  >
                    <Input
                      prefix={<MailOutlined />}
                      placeholder={t('login.emailPlaceholder')}
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item
                    name="password"
                    rules={[
                      { required: true, message: t('login.passwordRequired') },
                      { min: 6, message: t('login.passwordLength') },
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder={t('login.passwordPlaceholder')}
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item
                    name="confirmPassword"
                    dependencies={['password']}
                    rules={[
                      {
                        required: true,
                        message: t('login.confirmPasswordRequired'),
                      },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue('password') === value) {
                            return Promise.resolve()
                          }
                          return Promise.reject(
                            new Error(t('login.passwordMismatch'))
                          )
                        },
                      }),
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder={t('login.confirmPasswordPlaceholder')}
                      size="large"
                    />
                  </Form.Item>

                  <div className="form-options">
                    <Checkbox
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                    >
                      {t('login.agreeTerms1')}
                      <a href="#" className="terms-link">
                        {t('login.serviceTerms')}
                      </a>
                      {t('login.agreeTerms2')}
                      <a href="#" className="terms-link">
                        {t('login.privacyPolicy')}
                      </a>
                    </Checkbox>
                  </div>

                  <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    className="submit-btn"
                    loading={registerLoading}
                    block
                  >
                    {registerLoading
                      ? t('login.registering')
                      : t('user.register')}
                  </Button>
                </Form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
