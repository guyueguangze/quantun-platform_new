import request from './request'

/**
 * 获取量子任务列表
 */
export const getTaskList = (params) => {
  return request({
    url: '/quantum/tasks',
    method: 'get',
    params,
  })
}

/**
 * 创建量子任务
 */
export const createTask = (data) => {
  return request({
    url: '/quantum/task',
    method: 'post',
    data,
  })
}

/**
 * 获取任务详情
 */
export const getTaskDetail = (id) => {
  return request({
    url: `/quantum/task/${id}`,
    method: 'get',
  })
}

/**
 * 删除任务
 */
export const deleteTask = (id) => {
  return request({
    url: `/quantum/task/${id}`,
    method: 'delete',
  })
}

/**
 * 运行量子任务
 */
export const runTask = (data) => {
  return request({
    url: '/quantum/run',
    method: 'post',
    data,
  })
}

/**
 * 获取任务结果
 */
export const getTaskResult = (id) => {
  return request({
    url: `/quantum/result/${id}`,
    method: 'get',
  })
}

/**
 * 调用Python计算
 */
export const callPython = (data) => {
  return request({
    url: '/python/call',
    method: 'post',
    data,
  })
}

/**
 * 查询Python计算是否完成
 */
export const isPythonFinished = (params) => {
  return request({
    url: '/python/finish',
    method: 'get',
    params,
  })
}

/**
 * 获取Python计算结果
 */
export const getPythonResult = (params) => {
  return request({
    url: '/python/result',
    method: 'get',
    params,
  })
}

/**
 * 搜索证券信息
 */
export const getSecurityInfo = (params) => {
  return request({
    url: '/security/search',
    method: 'get',
    params,
  })
}

/**
 * 回测收益对比
 */
export const profitCompare = (params) => {
  return request({
    url: '/back/profit/compare',
    method: 'get',
    params,
  })
}

/**
 * 保存参数模板
 */
export const saveTemplate = (data) => {
  return request({
    url: '/template/save',
    method: 'post',
    data,
  })
}

/**
 * 获取参数模板列表
 */
export const getTemplates = (params) => {
  return request({
    url: '/template/query',
    method: 'get',
    params,
  })
}

/**
 * 删除参数模板
 */
export const deleteTemplate = (data) => {
  return request({
    url: '/template/delete',
    method: 'post',
    data,
  })
}

/**
 * 任务管理 - 查询任务记录
 */
export const queryRecord = (params) => {
  return request({
    url: '/record/query',
    method: 'get',
    params,
  })
}

/**
 * 任务管理 - 终止任务
 */
export const terminateRecord = (data) => {
  return request({
    url: '/record/terminate',
    method: 'post',
    data,
  })
}

/**
 * 任务管理 - 查看任务详情
 */
export const detailRecord = (params) => {
  return request({
    url: '/record/detail',
    method: 'get',
    params,
  })
}

/**
 * 运行量子电路 (运行QASM代码)
 */
export const runQuantumCircuit = (data) => {
  return request({
    url: '/quantum/run-qasm',
    method: 'post',
    data,
  })
}

/**
 * 验证QASM代码
 */
export const validateQasmCode = (data) => {
  return request({
    url: '/quantum/validate-qasm',
    method: 'post',
    data,
  })
}

/**
 * 导出量子电路
 */
export const exportQuantumCircuit = (data) => {
  return request({
    url: '/quantum/circuit/export',
    method: 'post',
    data,
    responseType: 'blob',
  })
}
