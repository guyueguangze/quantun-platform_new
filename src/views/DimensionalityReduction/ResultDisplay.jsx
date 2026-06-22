import {
  Card,
  Empty,
  Statistic,
  Row,
  Col,
  Typography,
  Tag,
  Space,
  Table,
} from 'antd'
import {
  BarChartOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ArrowRightOutlined,
  FundProjectionScreenOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { useRef, useEffect, useState } from 'react'
import { HeatMap, HeatMapModal } from '@/components'
import Circuit from '@/components/Circuit'
import './index.less'

const { Title, Text, Paragraph } = Typography

export default function ResultDisplay({
  results,
  params,
  loading,
  executionTime,
  citcuitDatas,
}) {
  const { t } = useTranslation()
  const initHeatMapRef = useRef(null)
  const resultHeatMapRef = useRef(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalOption, setModalOption] = useState(null)

  // 解析结果数据 - 支持多种格式
  console.log('数据降维-results:', results)

  let resultData = []

  // 处理多种可能的数据格式
  if (Array.isArray(results?.data)) {
    resultData = results.data
  } else if (Array.isArray(results?.matrix)) {
    resultData = results.matrix
  } else if (Array.isArray(results)) {
    resultData = results
  } else if (results?.data && typeof results.data === 'object') {
    // 如果 data 是对象但不是数组，尝试从其他字段获取
    resultData = results.data.matrix || results.data.data || []
  }

  console.log('处理后的 resultData:', resultData)

  const resultDesc = results?.desc || results?.description || ''
  const resultMatrix = resultData

  // 获取电路数据（从 index.jsx 中处理并传递过来）
  const circuitData = results?.circuitData || null

  // 验证数据有效性
  const isValidMatrix =
    Array.isArray(resultMatrix) &&
    resultMatrix.length > 0 &&
    Array.isArray(resultMatrix[0]) &&
    resultMatrix[0].length > 0

  console.log(
    'isValidMatrix:',
    isValidMatrix,
    '行数:',
    resultMatrix.length,
    '列数:',
    resultMatrix[0]?.length
  )

  // 计算维度信息
  const rowCount = isValidMatrix ? resultMatrix.length : 0
  const colCount = isValidMatrix ? resultMatrix[0].length : 0
  const originalCols = params?.columns || colCount
  const dimensionReduction = originalCols - colCount
  const reductionPercentage =
    originalCols > 0
      ? ((dimensionReduction / originalCols) * 100).toFixed(1)
      : 0

  // 准备表格列 - 添加保护
  const tableColumns = Array.from(
    { length: Math.max(colCount, 0) },
    (_, i) => ({
      title: `${t('dimensionalityReduction.feature')} ${i + 1}`,
      dataIndex: `col${i}`,
      key: `col${i}`,
      width: 120,
      render: (value) => {
        // 格式化数字显示
        return typeof value === 'number' && !isNaN(value)
          ? value.toFixed(6)
          : value
      },
    })
  )

  // 准备表格数据 - 添加保护
  const tableData = isValidMatrix
    ? resultMatrix.map((row, index) => ({
        key: index,
        ...Object.fromEntries(
          (Array.isArray(row) ? row : []).map((val, colIndex) => [
            `col${colIndex}`,
            val,
          ])
        ),
      }))
    : []

  // 绘制热力图 - useEffect 必须在所有条件判断之前
  useEffect(() => {
    if (!results) return

    // 使用 setTimeout 确保组件已完全渲染
    const timer = setTimeout(() => {
      // 绘制初始数据热力图
      if (initHeatMapRef.current && params?.data && params.data.length > 0) {
        initHeatMapRef.current.paintChart({ data: params.data })
      }

      // 绘制降维后数据热力图
      if (resultHeatMapRef.current && resultMatrix && resultMatrix.length > 0) {
        resultHeatMapRef.current.paintChart({ data: resultMatrix })
      }
    }, 100)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results, params])

  // 条件渲染 - 放在所有 Hooks 之后
  if (loading && !results) {
    return null
  }

  // if (!results) {
  //   return (
  //     <div className="result-display-container">
  //       <Card className="result-card" bordered={false}>
  //         <div className="card-title">
  //           <BarChartOutlined />
  //           <span>{t('dimensionalityReduction.results')}</span>
  //         </div>
  //         <Empty description={t('dimensionalityReduction.noResults')} />
  //       </Card>
  //     </div>
  //   )
  // }

  if (!resultMatrix || resultMatrix.length === 0) {
    return (
      <div className="result-display-container">
        <Card className="result-card" bordered={false}>
          <div className="card-title">
            <BarChartOutlined />
            <span>{t('dimensionalityReduction.results')}</span>
          </div>
          <Empty description={t('dimensionalityReduction.noResults')} />
        </Card>
      </div>
    )
  }

  const handleShowDetail = (option) => {
    setModalOption(option)
    setModalOpen(true)
  }

  return (
    <div className="result-display-container">
      <Card className="result-card" bordered={false}>
        {/* <div className="card-title">
          <BarChartOutlined />
          <span>{t('dimensionalityReduction.results')}</span>
          <Tag icon={<CheckCircleOutlined />} color="success">
            {t('dimensionalityReduction.completed')}
          </Tag>
        </div> */}

        {/* 结果描述 */}
        {resultDesc && (
          <div style={{ marginBottom: 20 }}>
            <Paragraph>
              <Text strong>
                {t('dimensionalityReduction.resultDescription')}:{' '}
              </Text>
              <Text>{resultDesc}</Text>
            </Paragraph>
          </div>
        )}

        {/* 降维统计 */}
        <div className="result-stats">
          <Row gutter={16}>
            <Col span={6}>
              <Statistic
                title={t('dimensionalityReduction.originalDimension')}
                value={originalCols}
                suffix={t('dimensionalityReduction.dimensions')}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title={t('dimensionalityReduction.reducedDimension')}
                value={colCount}
                suffix={t('dimensionalityReduction.dimensions')}
                valueStyle={{ color: '#3f8600' }}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title={t('dimensionalityReduction.reductionRate')}
                value={reductionPercentage}
                suffix="%"
                valueStyle={{ color: '#1890ff' }}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title={t('dimensionalityReduction.dataRows')}
                value={rowCount}
                suffix={t('dimensionalityReduction.rows')}
              />
            </Col>
          </Row>
        </div>

        {/* 量子电路图展示区域 */}
        <div className="quantum-circuit-section" style={{ marginTop: 24 }}>
          <Title level={5}>
            <FundProjectionScreenOutlined style={{ marginRight: 8 }} />
            {t('dimensionalityReduction.quantumCircuit') || '量子电路图'}
          </Title>
          <Card
            className="quantum-circuit-card"
            bordered
            style={{
              minHeight: 300,
              background: '#fafafa',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* 量子电路图渲染区域 */}
            <div
              id="quantum-circuit-container"
              style={{
                width: '100%',
                minHeight: 280,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {circuitData && circuitData.circuitGates ? (
                <Circuit
                  circuitGates={circuitData.circuitGates}
                  lineNumber={circuitData?.numQubits || 4}
                  previewMode={true}
                />
              ) : (
                <Text type="secondary">
                  {t('dimensionalityReduction.circuitPlaceholder') ||
                    '量子电路图将在此处显示'}
                </Text>
              )}
              {/* 原始的注释代码
              {circuitData && circuitData.circuitGates ? (
                <Circuit
                  circuitGates={circuitData.circuitGates}
                  lineNumber={circuitData.numQubits || 4}
                  previewMode={true}
                />
              ) : (
                <Text type="secondary">
                  {t('dimensionalityReduction.circuitPlaceholder') ||
                    '量子电路图将在此处显示'}
                </Text>
              )} */}
            </div>
          </Card>
          {/* 电路信息统计 */}
          {(circuitData?.numQubits ||
            circuitData?.numColumns ||
            results?.circuitDepth ||
            results?.gateCount ||
            results?.numQubits) && (
            <Row gutter={16} style={{ marginTop: 16 }}>
              {(circuitData?.numQubits || results?.numQubits) && (
                <Col span={8}>
                  <Statistic
                    title={
                      t('dimensionalityReduction.numQubits') || '量子比特数'
                    }
                    value={circuitData?.numQubits || results?.numQubits}
                    prefix={<FundProjectionScreenOutlined />}
                  />
                </Col>
              )}
              {(circuitData?.numColumns || results?.circuitDepth) && (
                <Col span={8}>
                  <Statistic
                    title={
                      t('dimensionalityReduction.circuitDepth') || '电路深度'
                    }
                    value={circuitData?.numColumns || results?.circuitDepth}
                  />
                </Col>
              )}
              {results?.gateCount && (
                <Col span={8}>
                  <Statistic
                    title={
                      t('dimensionalityReduction.gateCount') || '量子门数量'
                    }
                    value={results.gateCount}
                  />
                </Col>
              )}
            </Row>
          )}
        </div>

        {/* 降维过程说明 - 热力图对比 */}
        <div className="reduction-process">
          <Title level={5}>
            {t('dimensionalityReduction.reductionProcess')}
          </Title>
          <Space
            size="large"
            align="center"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            <div className="process-item" style={{ textAlign: 'center' }}>
              <Tag
                color="blue"
                style={{ fontSize: 14, padding: '8px 16px', marginBottom: 8 }}
              >
                {params.rows} × {originalCols}
              </Tag>
              <Text
                type="secondary"
                style={{ display: 'block', marginBottom: 8 }}
              >
                {t('dimensionalityReduction.originalMatrix')}
              </Text>
              <div style={{ display: 'inline-block' }}>
                <HeatMap ref={initHeatMapRef} onShowDetail={handleShowDetail} />
              </div>
            </div>
            <ArrowRightOutlined style={{ fontSize: 24, color: '#1890ff' }} />
            <div className="process-item" style={{ textAlign: 'center' }}>
              <Tag
                color="green"
                style={{ fontSize: 14, padding: '8px 16px', marginBottom: 8 }}
              >
                {rowCount} × {colCount}
              </Tag>
              <Text
                type="secondary"
                style={{ display: 'block', marginBottom: 8 }}
              >
                {t('dimensionalityReduction.reducedMatrix')}
              </Text>
              <div style={{ display: 'inline-block' }}>
                <HeatMap
                  ref={resultHeatMapRef}
                  onShowDetail={handleShowDetail}
                />
              </div>
            </div>
          </Space>
        </div>

        {/* 降维后的数据预览 */}
        <div className="result-preview">
          <Title level={5}>{t('dimensionalityReduction.dataPreview')}</Title>
          <Paragraph type="secondary">
            {t('dimensionalityReduction.showingAllData')}
          </Paragraph>
          <Table
            columns={tableColumns}
            dataSource={tableData}
            pagination={false}
            scroll={{ x: 'max-content' }}
            size="small"
            bordered
          />
        </div>

        {/* 降维效果说明 */}
        <div className="result-description">
          <Title level={5}>
            {t('dimensionalityReduction.effectDescription')}
          </Title>
          <ul>
            <li>
              {t('dimensionalityReduction.resultDesc1', {
                original: originalCols,
                reduced: colCount,
              })}
            </li>
            <li>
              {t('dimensionalityReduction.resultDesc2', {
                percentage: reductionPercentage,
              })}
            </li>
            <li>{t('dimensionalityReduction.resultDesc3')}</li>
          </ul>
        </div>
      </Card>

      <HeatMapModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        option={modalOption}
      />
    </div>
  )
}
