import axios from 'axios'
import { appMessage } from '@/utils/antdFeedback'

// 创建 axios 实例
const request = axios.create({
  baseURL: '/janus',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 从 localStorage 获取 token
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    const res = response.data

    // 后端返回格式: {returnCode: 0, errorMessage: '', result: {...}}
    // returnCode === 0 表示成功
    if (res.returnCode !== undefined && res.returnCode !== 0) {
      appMessage.error(res.errorMessage || '请求失败')
      return Promise.reject(new Error(res.errorMessage || '请求失败'))
    }

    // 成功时返回 result 字段
    return res.result !== undefined ? res.result : res
  },
  (error) => {
    if (error.response) {
      switch (error.response.status) {
        case 401:
          appMessage.error('未授权，请重新登录')
          localStorage.removeItem('token')
          window.location.href = '/quantumFinance/login'
          break
        case 403:
          window.location.href = '/quantumFinance/login'
          appMessage.error('拒绝访问')
          break
        case 404:
          appMessage.error('请求地址不存在')
          break
        case 500:
          appMessage.error('服务器内部错误')
          break
        case 502:
          appMessage.error('网关错误，请检查后端服务是否正常')
          break
        case 503:
          appMessage.error(error.response.data?.errorMessage || '请求失败')
          window.location.href = '/quantumFinance/login'

          break
        case 504:
          appMessage.error('网关超时，请稍后重试')
          break
        default:
          appMessage.error(error.response.data?.errorMessage || '请求失败')
      }
    } else {
      appMessage.error('网络错误，请检查网络连接')
    }
    return Promise.reject(error)
  }
)

export default request
