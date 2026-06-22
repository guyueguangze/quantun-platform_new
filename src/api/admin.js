import request from './request'

const SERVER = '/admin'

// 获取用户列表（支持搜索和分页）
export function listUsers(params = {}) {
  return request({
    url: SERVER + '/users',
    method: 'get',
    params,
  })
}

// 根据ID获取用户详情
export function getUserById(userId) {
  return request({
    url: SERVER + `/users/${userId}`,
    method: 'get',
  })
}

// 保存用户信息（创建或更新）
export function saveUser(userData) {
  return request({
    url: SERVER + '/users',
    method: 'post',
    data: userData,
  })
}

// 删除用户
export function deleteUser(userId) {
  return request({
    url: SERVER + `/users/${userId}`,
    method: 'delete',
  })
}

// 获取统计数据
export function getStats() {
  return request({
    url: SERVER + '/stats',
    method: 'get',
  })
}

// 获取最近活动
export function getRecentActivities(params = {}) {
  return request({
    url: SERVER + '/activities',
    method: 'get',
    params,
  })
}

// 获取系统设置
export function getSystemSettings() {
  return request({
    url: SERVER + '/settings',
    method: 'get',
  })
}

// 保存系统设置
export function saveSystemSettings(settings) {
  return request({
    url: SERVER + '/settings',
    method: 'post',
    data: settings,
  })
}
