export * from './user'
export * from './quantum'
export * from './admin'
export { default as request } from './request'

import request from './request'

const SERVER = ''

// 模板管理接口
export function saveTemplate(data) {
  return request.post(SERVER + '/template/save', data)
}

export function getTemplates(params) {
  return request.get(SERVER + '/template/query', { params })
}

export function delTemplate(data) {
  return request.post(SERVER + '/template/delete', data)
}

// 搜索证券
export function getSecurityInfo(params) {
  return request.get(SERVER + '/security/search', { params })
}

export function getStockDataStatus() {
  return request.get(SERVER + '/stock-data/status')
}

export function getStockSecurities(params) {
  return request.get(SERVER + '/stock-data/securities', { params })
}

export function importSelectedStocks(data) {
  return request.post(SERVER + '/stock-data/import-selected', data)
}

export function getStockImportJobs(params) {
  return request.get(SERVER + '/stock-data/jobs', { params })
}
