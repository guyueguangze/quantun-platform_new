import { useState, useEffect } from 'react'
import {
  Card,
  Table,
  Button,
  Form,
  Input,
  Select,
  Modal,
  App,
  Tag,
  Radio,
  Space,
  Row,
  Col,
  Typography,
} from 'antd'
import {
  PlusOutlined,
  SearchOutlined,
  ReloadOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  StopOutlined,
} from '@ant-design/icons'
import { listUsers, saveUser, deleteUser } from '@/api/admin'
import './index.less'

const { Title, Text } = Typography
const { Option } = Select

const Users = () => {
  const { message: messageApi, modal } = App.useApp()
  const [form] = Form.useForm()
  const [userForm] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [userList, setUserList] = useState([])
  const [total, setTotal] = useState(0)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
  })
  const [searchForm, setSearchForm] = useState({
    username: '',
    email: '',
    status: undefined,
    role: undefined,
  })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [currentUserId, setCurrentUserId] = useState(null)
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    loadUserList()
  }, [pagination.current, pagination.pageSize])

  // 构建查询参数
  const buildQueryParams = () => {
    const params = {
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    }

    if (searchForm.username) {
      params.username = searchForm.username
    }
    if (searchForm.email) {
      params.email = searchForm.email
    }
    if (searchForm.status !== undefined) {
      params.status = searchForm.status
    }
    if (searchForm.role) {
      params.role = searchForm.role
    }

    return params
  }

  // 加载用户列表
  const loadUserList = async () => {
    setLoading(true)
    try {
      const params = buildQueryParams()
      const response = await listUsers(params)

      if (response && response.list) {
        setUserList(response.list || [])
        setTotal(response.total || 0)
      } else if (response && Array.isArray(response)) {
        setUserList(response)
        setTotal(response.length)
      } else {
        setUserList([])
        setTotal(0)
      }
    } catch (error) {
      console.error('获取用户列表失败:', error)
      messageApi.open({
        type: 'error',
        content: '获取用户列表失败',
      })
      setUserList([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }

  // 搜索
  const handleSearch = () => {
    const values = form.getFieldsValue()
    setSearchForm(values)
    setPagination({ ...pagination, current: 1 })
    setTimeout(() => {
      loadUserList()
    }, 100)
  }

  // 重置搜索
  const handleReset = () => {
    form.resetFields()
    setSearchForm({
      username: '',
      email: '',
      status: undefined,
      role: undefined,
    })
    setPagination({ ...pagination, current: 1 })
    setTimeout(() => {
      loadUserList()
    }, 100)
  }

  // 分页改变
  const handleTableChange = (newPagination) => {
    setPagination({
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    })
  }

  // 显示添加对话框
  const showAddDialog = () => {
    setIsEdit(false)
    setCurrentUserId(null)
    setDialogVisible(true)
    resetUserForm()
  }

  // 编辑用户
  const handleEdit = (record) => {
    setIsEdit(true)
    setCurrentUserId(record.id)
    setDialogVisible(true)
    userForm.setFieldsValue({
      username: record.username,
      email: record.email,
      password: '',
      confirmPassword: '',
      role: record.role,
      status: record.status,
    })
  }

  // 切换用户状态
  const handleToggleStatus = async (record) => {
    const newStatus = record.status === 1 ? 0 : 1
    const statusText = newStatus === 1 ? '启用' : '禁用'

    modal.confirm({
      title: '提示',
      content: `确定要${statusText}用户 "${record.username}" 吗？`,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          const userData = {
            id: record.id,
            username: record.username,
            email: record.email,
            role: record.role,
            status: newStatus,
          }

          const response = await saveUser(userData)
          if (response && response.success !== false) {
            messageApi.open({
              type: 'success',
              content: `${statusText}成功`,
            })
            loadUserList()
          } else {
            messageApi.open({
              type: 'error',
              content: response?.message || `${statusText}失败`,
            })
          }
        } catch (error) {
          console.error('更新用户状态失败:', error)
          messageApi.open({
            type: 'error',
            content: '更新用户状态失败',
          })
        }
      },
    })
  }

  // 删除用户
  const handleDelete = (record) => {
    setDeleteTarget(record)
    setDeleteDialogVisible(true)
  }

  const handleDeleteCancel = () => {
    if (deleteLoading) {
      return
    }
    setDeleteDialogVisible(false)
    setDeleteTarget(null)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget?.id) {
      messageApi.open({
        type: 'error',
        content: '缺少用户ID，无法删除',
      })
      return
    }

    setDeleteLoading(true)
    try {
      const response = await deleteUser(deleteTarget.id)
      if (response && response.success !== false) {
        messageApi.open({
          type: 'success',
          content: '删除成功',
        })
        setDeleteDialogVisible(false)
        setDeleteTarget(null)
        await loadUserList()
      } else {
        messageApi.open({
          type: 'error',
          content: response?.message || '删除失败',
        })
      }
    } catch (error) {
      console.error('删除用户失败:', error)
      messageApi.open({
        type: 'error',
        content: '删除用户失败',
      })
    } finally {
      setDeleteLoading(false)
    }
  }

  // 提交用户表单
  const handleSubmit = async () => {
    try {
      const values = await userForm.validateFields()

      // 如果不是编辑模式，验证密码确认
      if (!isEdit && values.password !== values.confirmPassword) {
        messageApi.open({
          type: 'error',
          content: '两次输入密码不一致',
        })
        return
      }

      setSubmitLoading(true)

      const userData = {
        username: values.username,
        email: values.email,
        password: values.password,
        role: values.role,
        status: values.status,
      }

      if (isEdit) {
        userData.id = currentUserId
        // 编辑时，如果密码为空则不发送密码字段
        if (!values.password) {
          delete userData.password
        }
      }

      const response = await saveUser(userData)
      const successMessage = isEdit ? '更新成功' : '创建成功'
      const errorMessage = isEdit ? '更新失败' : '创建失败'

      if (response && response.success !== false) {
        messageApi.open({
          type: 'success',
          content: successMessage,
        })
        setDialogVisible(false)
        loadUserList()
      } else {
        messageApi.open({
          type: 'error',
          content: response?.message || errorMessage,
        })
      }
    } catch (error) {
      if (error.errorFields) {
        // 表单验证错误
        return
      }
      console.error('提交用户信息失败:', error)
      messageApi.open({
        type: 'error',
        content: '操作失败',
      })
    } finally {
      setSubmitLoading(false)
    }
  }

  // 重置用户表单
  const resetUserForm = () => {
    userForm.resetFields()
    userForm.setFieldsValue({
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'USER',
      status: 1,
    })
  }

  // 表格列定义
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
      width: 100,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      width: 180,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status) => (
        <Tag color={status === 1 ? 'success' : 'error'}>
          {status === 1 ? '启用' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 80,
      render: (role) => (
        <Tag color={role === 'ADMIN' ? 'warning' : 'blue'}>
          {role === 'ADMIN' ? '管理员' : '普通用户'}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 150,
    },
    {
      title: '最后登录',
      dataIndex: 'lastLoginTime',
      key: 'lastLoginTime',
      width: 150,
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            type="primary"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Button
            size="small"
            type={record.status === 1 ? 'default' : 'primary'}
            icon={
              record.status === 1 ? <StopOutlined /> : <CheckCircleOutlined />
            }
            onClick={() => handleToggleStatus(record)}
          >
            {record.status === 1 ? '禁用' : '启用'}
          </Button>
          <Button
            size="small"
            type="primary"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <div className="users-manage">
      {/* 页面标题和操作按钮 */}
      <div className="page-header">
        <div className="header-left">
          <Title level={2}>用户管理</Title>
          <Text type="secondary">管理系统中的所有用户账户</Text>
        </div>
        <div className="header-right">
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={showAddDialog}
          >
            添加用户
          </Button>
        </div>
      </div>

      {/* 搜索和筛选 */}
      <div className="search-section">
        <Card>
          <Form form={form} layout="inline" className="search-form">
            <Form.Item label="用户名" name="username">
              <Input
                placeholder="请输入用户名"
                allowClear
                onPressEnter={handleSearch}
              />
            </Form.Item>
            <Form.Item label="邮箱" name="email">
              <Input
                placeholder="请输入邮箱"
                allowClear
                onPressEnter={handleSearch}
              />
            </Form.Item>
            <Form.Item label="状态" name="status">
              <Select
                placeholder="请选择状态"
                allowClear
                style={{ width: 120 }}
              >
                <Option value={1}>启用</Option>
                <Option value={0}>禁用</Option>
              </Select>
            </Form.Item>
            <Form.Item label="角色" name="role">
              <Select
                placeholder="请选择角色"
                allowClear
                style={{ width: 120 }}
              >
                <Option value="ADMIN">管理员</Option>
                <Option value="USER">普通用户</Option>
              </Select>
            </Form.Item>
            <Form.Item>
              <Space>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={handleSearch}
                >
                  搜索
                </Button>
                <Button icon={<ReloadOutlined />} onClick={handleReset}>
                  重置
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>
      </div>

      {/* 用户列表 */}
      <div className="table-section">
        <Card>
          <div className="table-header">
            <Title level={4} style={{ margin: 0 }}>
              用户列表
            </Title>
            <Text type="secondary">共 {total} 条记录</Text>
          </div>

          <Table
            columns={columns}
            dataSource={userList}
            rowKey="id"
            loading={loading}
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: total,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条`,
              pageSizeOptions: ['10', '20', '50', '100'],
            }}
            onChange={handleTableChange}
            scroll={{ x: 1200 }}
          />
        </Card>
      </div>

      {/* 添加/编辑用户对话框 */}
      <Modal
        title={isEdit ? '编辑用户' : '添加用户'}
        open={dialogVisible}
        onCancel={() => {
          setDialogVisible(false)
          resetUserForm()
        }}
        onOk={handleSubmit}
        confirmLoading={submitLoading}
        width={600}
      >
        <Form
          form={userForm}
          layout="vertical"
          initialValues={{
            role: 'USER',
            status: 1,
          }}
        >
          <Form.Item
            label="用户名"
            name="username"
            rules={[
              { required: true, message: '请输入用户名' },
              { min: 3, max: 20, message: '长度在 3 到 20 个字符' },
            ]}
          >
            <Input placeholder="请输入用户名" disabled={isEdit} />
          </Form.Item>
          <Form.Item
            label="邮箱"
            name="email"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入正确的邮箱格式' },
            ]}
          >
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          {!isEdit && (
            <>
              <Form.Item
                label="密码"
                name="password"
                rules={[
                  { required: true, message: '请输入密码' },
                  { min: 6, message: '密码长度不能少于6位' },
                ]}
              >
                <Input.Password placeholder="请输入密码" />
              </Form.Item>
              <Form.Item
                label="确认密码"
                name="confirmPassword"
                dependencies={['password']}
                rules={[
                  { required: true, message: '请确认密码' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve()
                      }
                      return Promise.reject(new Error('两次输入密码不一致'))
                    },
                  }),
                ]}
              >
                <Input.Password placeholder="请确认密码" />
              </Form.Item>
            </>
          )}
          {isEdit && (
            <Form.Item label="密码" name="password">
              <Input.Password placeholder="留空则不修改密码" />
            </Form.Item>
          )}
          <Form.Item
            label="角色"
            name="role"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select placeholder="请选择角色">
              <Option value="ADMIN">管理员</Option>
              <Option value="USER">普通用户</Option>
            </Select>
          </Form.Item>
          <Form.Item
            label="状态"
            name="status"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Radio.Group>
              <Radio value={1}>启用</Radio>
              <Radio value={0}>禁用</Radio>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="删除用户"
        open={deleteDialogVisible}
        onOk={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        confirmLoading={deleteLoading}
        okText="确定"
        cancelText="取消"
        okButtonProps={{ danger: true }}
      >
        <p>
          确定要删除用户 “{deleteTarget?.username || ''}” 吗？此操作不可恢复。
        </p>
      </Modal>
    </div>
  )
}

export default Users
