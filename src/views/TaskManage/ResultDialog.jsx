import { useState, useEffect } from 'react'
import { Modal, Spin, message } from 'antd'
import { useTranslation } from 'react-i18next'
import { detailRecord } from '@/api/quantum'
import { convertQasmToCircuitData } from '@/utils/quantumCircuit'
import QuantumFinanceResult from '@/views/QuantumFinance/ResultDisplay'
import PortfolioOptimizationResult from '@/views/PortfolioOptimization/ResultDisplay'
import VolumeReversalResult from '@/views/VolumeReversal/ResultDisplay'
import DimensionalityReductionResult from '@/views/DimensionalityReduction/ResultDisplay'
import IndexTrackingResult from '@/views/IndexTracking/ResultDisplay'
import './ResultDialog.less'

const ResultDialog = ({ open, onClose, task }) => {
  const { t } = useTranslation()
  const [messageApi, messageContextHolder] = message.useMessage()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [calcParamData, setCalcParamData] = useState(null)

  useEffect(() => {
    if (open && task) {
      loadTaskDetail()
    } else {
      // 关闭时重置数据
      setResult(null)
      setCalcParamData(null)
    }
  }, [open, task])

  const loadTaskDetail = async () => {
    if (!task?.requestId) return

    setLoading(true)
    try {
      const response = await detailRecord({ requestId: task.requestId })
      console.log('原始响应:', response)

      if (response) {
        // 处理结果数据 - 支持多种格式
        let resultData = response.result

        // 如果 result 字段不存在或为空，根据应用类型设置默认值
        if (
          resultData === undefined ||
          resultData === null ||
          resultData === ''
        ) {
          console.warn('响应中没有 result 字段')
          // 检查是否有其他可能包含结果的字段
          if (response.data) {
            resultData = response.data
            console.log('使用 response.data 作为结果数据')
          } else if (response.matrix) {
            resultData = { matrix: response.matrix }
            console.log('使用 response.matrix 作为结果数据')
          } else {
            // 对于某些应用（如倒量交易、数据降维），可能只返回 params，result 为空
            // 这种情况下，我们设置一个空对象，让组件自行处理
            console.warn('未找到任何结果数据，使用空对象')
            resultData = {}
          }
        }
        // 如果 result 是字符串，尝试解析
        else if (typeof resultData === 'string') {
          try {
            resultData = JSON.parse(resultData)
          } catch (e) {
            console.warn('解析 result 字符串失败:', e)
            resultData = {}
          }
        }

        // 如果 result 是数组且应用是期权定价，处理 QASM 并包装为标准格式
        if (Array.isArray(resultData) && parseInt(task.applicationId) === 1) {
          // 尝试从第一个结果项中提取 QASM 代码
          const firstItem = resultData[0]
          if (firstItem?.qasm) {
            try {
              console.log('检测到期权定价 QASM 代码，开始转换...')
              const circuitResult = await convertQasmToCircuitData(
                firstItem.qasm
              )
              if (circuitResult.success) {
                console.log('期权定价量子电路数据转换成功:', circuitResult)
                // 包装时同时添加电路数据
                resultData = {
                  pricingResults: resultData,
                  circuitData: {
                    circuitGates: circuitResult.circuitGates,
                    numQubits: circuitResult.numQubits,
                    numColumns: circuitResult.numColumns,
                  },
                }
              } else {
                resultData = { pricingResults: resultData }
              }
            } catch (error) {
              console.error('期权定价量子电路转换失败:', error)
              resultData = { pricingResults: resultData }
            }
          } else {
            resultData = { pricingResults: resultData }
          }
        }

        console.log('处理后的结果数据:', resultData)

        // 对于其他应用，如果有 QASM 代码，转换为电路数据
        if (resultData.qasm && parseInt(task.applicationId) !== 1) {
          try {
            console.log('检测到 QASM 代码，开始转换...')
            const circuitResult = await convertQasmToCircuitData(
              resultData.qasm
            )
            if (circuitResult.success) {
              // 将电路数据添加到结果中
              resultData.circuitData = {
                circuitGates: circuitResult.circuitGates,
                numQubits: circuitResult.numQubits,
                numColumns: circuitResult.numColumns,
              }
              console.log('量子电路数据转换成功:', circuitResult)
            }
          } catch (error) {
            console.error('量子电路转换失败:', error)
            // 转换失败不影响主流程，继续显示其他结果
          }
        }

        setResult(resultData)

        // 解析参数数据
        try {
          const params =
            typeof response.params === 'string'
              ? JSON.parse(response.params)
              : response.params
          setCalcParamData(params || {})
          console.log('解析的参数:', params)
        } catch (e) {
          console.error('解析参数失败:', e)
          setCalcParamData({})
        }
      } else {
        messageApi.open({
          type: 'warning',
          content: t('taskPage.noTaskDetail'),
        })
      }
    } catch (error) {
      console.error('获取任务详情失败:', error)
      messageApi.open({
        type: 'error',
        content: t('taskPage.loadDetailFailed'),
      })
    } finally {
      setLoading(false)
    }
  }

  const renderResult = () => {
    if (!result || !task) return null

    const applicationId = parseInt(task.applicationId)

    // 调试：查看实际的结果数据结构
    console.log(`应用 ${applicationId} 的结果数据:`, result)
    console.log('结果类型:', typeof result)
    console.log('结果是否为数组:', Array.isArray(result))
    console.log('结果的 data 字段:', result?.data)

    switch (applicationId) {
      case 1: // 期权定价
        return (
          <QuantumFinanceResult
            results={result}
            result={result}
            optionType={calcParamData?.optionType || 'call'}
            circuitData={result?.circuitData}
            loading={loading}
          />
        )
      case 2: // 投资组合优化
        return (
          <PortfolioOptimizationResult
            results={{ ...result, requestId: task.requestId }}
            result={result}
            loading={loading}
            hiddenForcest={true}
          />
        )
      case 3: // 倒量交易
        return (
          <VolumeReversalResult
            results={result}
            result={result}
            params={calcParamData} // ✅ 使用 params 而非 calcParamData
            loading={loading}
            calcParamData={calcParamData}
          />
        )
      case 4: // 数据降维
        return (
          <DimensionalityReductionResult
            results={result}
            result={result}
            params={calcParamData}
            loading={loading}
            calcParamData={calcParamData}
          />
        )
      case 5: // 指数追踪
        return (
          <IndexTrackingResult
            results={{ data: result, requestId: task.requestId }}
          />
        )
      default:
        return <div>{t('taskPage.noResultComponent')}</div>
    }
  }

  return (
    <>
      {messageContextHolder}
      <Modal
        title={task?.applicationName || t('taskPage.view')}
        open={open}
        onCancel={onClose}
        footer={null}
        width={950}
        style={{ top: 20 }}
        styles={{ body: { height: 'calc(100vh - 120px)', overflow: 'auto' } }}
      >
        <Spin spinning={loading}>
          <div className="result-dialog-content">{renderResult()}</div>
        </Spin>
      </Modal>
    </>
  )
}

export default ResultDialog
