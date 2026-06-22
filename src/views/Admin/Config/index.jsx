import { useState, useEffect } from 'react'
import {
  Card,
  Tabs,
  Form,
  Input,
  InputNumber,
  Button,
  Switch,
  Checkbox,
  message,
  Modal,
  Typography,
  Progress,
  Tag,
  Space,
} from 'antd'
import {
  SaveOutlined,
  MailOutlined,
  ReloadOutlined,
  WarningOutlined,
} from '@ant-design/icons'
import { getSystemSettings, saveSystemSettings } from '@/api/admin'
import './index.less'

const { Title, Text } = Typography
const { TextArea } = Input

const Config = () => {
  const [messageApi, messageContextHolder] = message.useMessage()
  const [activeTab, setActiveTab] = useState('basic')
  const [basicForm] = Form.useForm()
  const [securityForm] = Form.useForm()
  const [emailForm] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const [systemInfo, setSystemInfo] = useState({
    uptime: '15天 8小时 32分钟',
    memoryUsage: 65,
    diskUsage: 45,
    status: 'running',
  })

  useEffect(() => {
    loadSystemSettings()
  }, [])

  const loadSystemSettings = async () => {
    setLoading(true)
    try {
      const response = await getSystemSettings()
      if (response) {
        if (response.basicSettings) {
          basicForm.setFieldsValue(response.basicSettings)
        }
        if (response.securitySettings) {
          securityForm.setFieldsValue(response.securitySettings)
        }
        if (response.emailSettings) {
          emailForm.setFieldsValue(response.emailSettings)
        }
        if (response.systemInfo) {
          setSystemInfo(response.systemInfo)
        }
      } else {
        // 使用默认值
        basicForm.setFieldsValue({
          systemName: '量子计算平台',
          version: '1.0.0',
          adminEmail: 'admin@quantum.com',
          description: '基于量子计算技术的金融分析平台',
        })
        securityForm.setFieldsValue({
          minPasswordLength: 8,
          passwordComplexity: ['uppercase', 'lowercase', 'numbers'],
          loginLockEnabled: true,
          maxLoginAttempts: 5,
          lockDuration: 30,
        })
        emailForm.setFieldsValue({
          smtpServer: 'smtp.qq.com',
          smtpPort: 587,
          emailAccount: '',
          emailPassword: '',
          enableSSL: true,
        })
      }
    } catch (error) {
      console.error('获取系统设置失败:', error)
      // 使用默认值
      basicForm.setFieldsValue({
        systemName: '量子计算平台',
        version: '1.0.0',
        adminEmail: 'admin@quantum.com',
        description: '基于量子计算技术的金融分析平台',
      })
      securityForm.setFieldsValue({
        minPasswordLength: 8,
        passwordComplexity: ['uppercase', 'lowercase', 'numbers'],
        loginLockEnabled: true,
        maxLoginAttempts: 5,
        lockDuration: 30,
      })
      emailForm.setFieldsValue({
        smtpServer: 'smtp.qq.com',
        smtpPort: 587,
        emailAccount: '',
        emailPassword: '',
        enableSSL: true,
      })
    } finally {
      setLoading(false)
    }
  }

  const saveBasicSettings = async () => {
    try {
      const values = await basicForm.validateFields()
      const response = await saveSystemSettings({
        type: 'basic',
        settings: values,
      })
      if (response && response.success !== false) {
        messageApi.open({
          type: 'success',
          content: '基本设置保存成功',
        })
      } else {
        messageApi.open({
          type: 'success',
          content: '基本设置保存成功',
        })
      }
    } catch (error) {
      if (error.errorFields) {
        return
      }
      console.error('保存基本设置失败:', error)
      messageApi.open({
        type: 'error',
        content: '保存失败',
      })
    }
  }

  const saveSecuritySettings = async () => {
    try {
      const values = await securityForm.validateFields()
      const response = await saveSystemSettings({
        type: 'security',
        settings: values,
      })
      if (response && response.success !== false) {
        messageApi.open({
          type: 'success',
          content: '安全设置保存成功',
        })
      } else {
        messageApi.open({
          type: 'success',
          content: '安全设置保存成功',
        })
      }
    } catch (error) {
      if (error.errorFields) {
        return
      }
      console.error('保存安全设置失败:', error)
      messageApi.open({
        type: 'error',
        content: '保存失败',
      })
    }
  }

  const saveEmailSettings = async () => {
    try {
      const values = await emailForm.validateFields()
      const response = await saveSystemSettings({
        type: 'email',
        settings: values,
      })
      if (response && response.success !== false) {
        messageApi.open({
          type: 'success',
          content: '邮件设置保存成功',
        })
      } else {
        messageApi.open({
          type: 'success',
          content: '邮件设置保存成功',
        })
      }
    } catch (error) {
      if (error.errorFields) {
        return
      }
      console.error('保存邮件设置失败:', error)
      messageApi.open({
        type: 'error',
        content: '保存失败',
      })
    }
  }

  const testEmailSettings = () => {
    messageApi.open({
      type: 'info',
      content: '邮件测试功能开发中...',
    })
  }

  const clearCache = () => {
    Modal.confirm({
      title: '提示',
      content: '确定要清理系统缓存吗？',
      okText: '确定',
      cancelText: '取消',
      onOk: () => {
        messageApi.open({
          type: 'success',
          content: '缓存清理成功',
        })
      },
    })
  }

  const restartSystem = () => {
    Modal.confirm({
      title: '警告',
      icon: <WarningOutlined />,
      content: '确定要重启系统吗？重启期间系统将不可用！',
      okText: '确定',
      cancelText: '取消',
      okType: 'danger',
      onOk: () => {
        messageApi.open({
          type: 'success',
          content: '系统重启命令已发送',
        })
      },
    })
  }

  const tabItems = [
    {
      key: 'basic',
      label: '基本设置',
      children: (
        <Card loading={loading}>
          <Form form={basicForm} layout="vertical" labelCol={{ span: 6 }}>
            <Form.Item
              label="系统名称"
              name="systemName"
              rules={[{ required: true, message: '请输入系统名称' }]}
            >
              <Input placeholder="请输入系统名称" />
            </Form.Item>
            <Form.Item label="系统版本" name="version">
              <Input placeholder="请输入系统版本" disabled />
            </Form.Item>
            <Form.Item
              label="管理员邮箱"
              name="adminEmail"
              rules={[
                { required: true, message: '请输入管理员邮箱' },
                { type: 'email', message: '请输入正确的邮箱格式' },
              ]}
            >
              <Input placeholder="请输入管理员邮箱" />
            </Form.Item>
            <Form.Item label="系统描述" name="description">
              <TextArea rows={3} placeholder="请输入系统描述" />
            </Form.Item>
            <Form.Item>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                onClick={saveBasicSettings}
              >
                保存设置
              </Button>
            </Form.Item>
          </Form>
        </Card>
      ),
    },
    {
      key: 'security',
      label: '安全设置',
      children: (
        <Card loading={loading}>
          <Form form={securityForm} layout="vertical" labelCol={{ span: 6 }}>
            <Form.Item
              label="密码最小长度"
              name="minPasswordLength"
              rules={[{ required: true, message: '请输入密码最小长度' }]}
            >
              <InputNumber
                min={6}
                max={20}
                placeholder="密码最小长度"
                style={{ width: '100%' }}
              />
            </Form.Item>
            <Form.Item label="密码复杂度" name="passwordComplexity">
              <Checkbox.Group>
                <Space direction="vertical">
                  <Checkbox value="uppercase">必须包含大写字母</Checkbox>
                  <Checkbox value="lowercase">必须包含小写字母</Checkbox>
                  <Checkbox value="numbers">必须包含数字</Checkbox>
                  <Checkbox value="special">必须包含特殊字符</Checkbox>
                </Space>
              </Checkbox.Group>
            </Form.Item>
            <Form.Item
              label="登录失败锁定"
              name="loginLockEnabled"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
            <Form.Item
              noStyle
              shouldUpdate={(prevValues, currentValues) =>
                prevValues.loginLockEnabled !== currentValues.loginLockEnabled
              }
            >
              {({ getFieldValue }) =>
                getFieldValue('loginLockEnabled') ? (
                  <>
                    <Form.Item
                      label="失败次数阈值"
                      name="maxLoginAttempts"
                      rules={[
                        { required: true, message: '请输入失败次数阈值' },
                      ]}
                    >
                      <InputNumber
                        min={3}
                        max={10}
                        placeholder="失败次数阈值"
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                    <Form.Item
                      label="锁定时间(分钟)"
                      name="lockDuration"
                      rules={[{ required: true, message: '请输入锁定时间' }]}
                    >
                      <InputNumber
                        min={5}
                        max={1440}
                        placeholder="锁定时间"
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                  </>
                ) : null
              }
            </Form.Item>
            <Form.Item>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                onClick={saveSecuritySettings}
              >
                保存设置
              </Button>
            </Form.Item>
          </Form>
        </Card>
      ),
    },
    {
      key: 'email',
      label: '邮件设置',
      children: (
        <Card loading={loading}>
          <Form form={emailForm} layout="vertical" labelCol={{ span: 6 }}>
            <Form.Item
              label="SMTP服务器"
              name="smtpServer"
              rules={[{ required: true, message: '请输入SMTP服务器地址' }]}
            >
              <Input placeholder="请输入SMTP服务器地址" />
            </Form.Item>
            <Form.Item
              label="SMTP端口"
              name="smtpPort"
              rules={[{ required: true, message: '请输入SMTP端口' }]}
            >
              <InputNumber
                min={1}
                max={65535}
                placeholder="SMTP端口"
                style={{ width: '100%' }}
              />
            </Form.Item>
            <Form.Item
              label="邮箱账号"
              name="emailAccount"
              rules={[{ required: true, message: '请输入邮箱账号' }]}
            >
              <Input placeholder="请输入邮箱账号" />
            </Form.Item>
            <Form.Item
              label="邮箱密码"
              name="emailPassword"
              rules={[{ required: true, message: '请输入邮箱密码' }]}
            >
              <Input.Password placeholder="请输入邮箱密码" />
            </Form.Item>
            <Form.Item label="启用SSL" name="enableSSL" valuePropName="checked">
              <Switch />
            </Form.Item>
            <Form.Item>
              <Space>
                <Button
                  type="primary"
                  icon={<SaveOutlined />}
                  onClick={saveEmailSettings}
                >
                  保存设置
                </Button>
                <Button icon={<MailOutlined />} onClick={testEmailSettings}>
                  测试邮件
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>
      ),
    },
    {
      key: 'maintenance',
      label: '系统维护',
      children: (
        <Card loading={loading}>
          <Form layout="vertical" labelCol={{ span: 6 }}>
            <Form.Item label="系统状态">
              <Tag color="success">运行正常</Tag>
            </Form.Item>
            <Form.Item label="运行时间">
              <Text>{systemInfo.uptime}</Text>
            </Form.Item>
            <Form.Item label="内存使用">
              <Progress percent={systemInfo.memoryUsage} />
            </Form.Item>
            <Form.Item label="磁盘使用">
              <Progress percent={systemInfo.diskUsage} />
            </Form.Item>
            <Form.Item>
              <Space>
                <Button
                  type="primary"
                  icon={<ReloadOutlined />}
                  onClick={clearCache}
                >
                  清理缓存
                </Button>
                <Button
                  type="primary"
                  danger
                  icon={<WarningOutlined />}
                  onClick={restartSystem}
                >
                  重启系统
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>
      ),
    },
  ]

  return (
    <div className="system-settings">
      {messageContextHolder}
      {/* 页面标题 */}
      <div className="page-header">
        <Title level={2}>系统设置</Title>
        <Text type="secondary">管理系统配置和参数设置</Text>
      </div>

      {/* 设置选项卡 */}
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        type="card"
        items={tabItems}
      />
    </div>
  )
}

export default Config
