import {
  Card,
  Empty,
  Result,
  Tag,
  Spin,
  Alert,
  Row,
  Col,
  Statistic,
  Typography,
} from 'antd'
import {
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  FundProjectionScreenOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import Circuit from '@/components/Circuit'
import './ResultDisplay.less'

const { Title, Text } = Typography

export default function ResultDisplay({
  results,
  params,
  loading,
  executionTime,
}) {
  const { t } = useTranslation()

  if (loading && !results) {
    return (
      <Card className="result-card" bordered={false}>
        <div className="card-title">
          <CheckCircleOutlined />
          <span>{t('volumeReversal.results')}</span>
        </div>
        <div className="loading-container">
          <Spin size="large" tip={t('volumeReversal.detecting')} />
        </div>
      </Card>
    )
  }

  if (
    !results ||
    (typeof results === 'object' &&
      Object.keys(results).length === 0 &&
      !params)
  ) {
    return (
      <Card className="result-card" bordered={false}>
        <div className="card-title">
          <CheckCircleOutlined />
          <span>{t('volumeReversal.results')}</span>
        </div>
        <Empty
          description={t('volumeReversal.noResults')}
          style={{ marginTop: 48, marginBottom: 48 }}
        />
      </Card>
    )
  }

  // 解析结果数据
  const parseResults = () => {
    try {
      if (typeof results === 'string') {
        const parsed = JSON.parse(results)
        console.log(parsed, 'parsed')
        return parsed.matrix || parsed.data || parsed || []
      }
      return results.matrix || results.data || results || []
    } catch (error) {
      console.error('Error parsing results:', error)
      return []
    }
  }

  const resultData = parseResults()
  const hasRisk =
    resultData &&
    resultData.length > 0 &&
    resultData.some((item) => item && item.length > 0)

  // 检查是否有有效的结果数据
  const hasValidResults =
    results &&
    (typeof results === 'string' ||
      results.matrix ||
      results.data ||
      Array.isArray(results))

  // 获取电路数据
  const circuitData = results?.circuitData || null

  return (
    <Card className="result-card" bordered={false}>
      <div className="card-title">
        <CheckCircleOutlined />
        <span>{t('volumeReversal.results')}</span>
        {executionTime && (
          <Tag color="blue" style={{ float: 'right' }}>
            {t('volumeReversal.executionTime')}: {executionTime}ms
          </Tag>
        )}
      </div>

      {/* 结果统计 */}
      <div className="result-stats">
        <Row gutter={16}>
          {params?.arrayData && (
            <Col xs={24} sm={12} md={6}>
              <Statistic
                title={t('volumeReversal.arraySize')}
                value={params.arrayData.length}
                prefix={t('volumeReversal.elements')}
              />
            </Col>
          )}
          {params?.tradingVolume !== undefined && (
            <Col xs={24} sm={12} md={6}>
              <Statistic
                title={t('volumeReversal.checkDimension')}
                value={params.tradingVolume}
                suffix={t('volumeReversal.tuple')}
              />
            </Col>
          )}
          {params?.riskMeasurementValue !== undefined && (
            <Col xs={24} sm={12} md={6}>
              <Statistic
                title={t('volumeReversal.riskThreshold')}
                value={(params.riskMeasurementValue * 100).toFixed(0)}
                suffix="%"
              />
            </Col>
          )}
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title={t('volumeReversal.riskDetection')}
              value={
                hasRisk
                  ? t('volumeReversal.hasRisk')
                  : t('volumeReversal.noRisk')
              }
              valueStyle={{
                color: hasRisk ? '#ff4d4f' : '#52c41a',
              }}
            />
          </Col>
        </Row>
      </div>

      {/* 量子电路图展示区域 */}
      {circuitData && (
        <div className="quantum-circuit-section">
          <Title level={5}>
            <FundProjectionScreenOutlined style={{ marginRight: 8 }} />
            {t('volumeReversal.quantumCircuit') || '量子电路图'}
          </Title>
          <Card className="quantum-circuit-card" bordered={false}>
            {/* 量子电路图渲染区域 */}
            <div id="quantum-circuit-container">
              {circuitData.circuitGates ? (
                <Circuit
                  circuitGates={circuitData.circuitGates}
                  lineNumber={circuitData?.numQubits || 4}
                  previewMode={true}
                />
              ) : (
                <Text type="secondary">
                  {t('volumeReversal.circuitPlaceholder') ||
                    '量子电路图将在此处显示'}
                </Text>
              )}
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
                <Col xs={24} sm={8}>
                  <Statistic
                    title={t('volumeReversal.numQubits') || '量子比特数'}
                    value={circuitData?.numQubits || results?.numQubits}
                    prefix={<FundProjectionScreenOutlined />}
                  />
                </Col>
              )}
              {(circuitData?.numColumns || results?.circuitDepth) && (
                <Col xs={24} sm={8}>
                  <Statistic
                    title={t('volumeReversal.circuitDepth') || '电路深度'}
                    value={circuitData?.numColumns || results?.circuitDepth}
                  />
                </Col>
              )}
              {results?.gateCount && (
                <Col xs={24} sm={8}>
                  <Statistic
                    title={t('volumeReversal.gateCount') || '量子门数量'}
                    value={results.gateCount}
                  />
                </Col>
              )}
            </Row>
          )}
        </div>
      )}

      {/* 结果状态 */}
      {!hasValidResults ? (
        <Alert
          message={t('volumeReversal.noResultData') || '计算结果不可用'}
          description={
            t('volumeReversal.noResultDataDesc') ||
            '未找到计算结果数据，可能是任务尚未完成或计算过程中出现了问题。'
          }
          type="info"
          showIcon
          className="result-alert"
        />
      ) : hasRisk ? (
        <Alert
          message={t('busi.volumeReversalResult1')}
          type="warning"
          icon={<ExclamationCircleOutlined />}
          showIcon
          className="result-alert"
        />
      ) : (
        <div className="no-risk-container">
          <Result
            status="success"
            title={t('volumeReversal.noRiskDetected')}
            subTitle={`${t('volumeReversal.noRiskPart1')} (${t(
              'volumeReversal.arraySize'
            )}: ${params.arrayData.length}, ${t(
              'volumeReversal.checkDimension'
            )}: ${params.tradingVolume})${t('volumeReversal.noRiskPart2')}${
              params.tradingVolume
            }${t('volumeReversal.noRiskPart3')}`}
          />
        </div>
      )}

      {/* 详细结果展示 */}
      {hasRisk ? (
        <div className="result-details">
          <div className="results-title">{t('volumeReversal.foundRisks')}</div>
          {resultData.map((combination, groupIndex) => {
            if (!combination || combination.length === 0) {
              return null
            }
            return (
              <div key={groupIndex} className="combination-group">
                <div className="group-label">
                  {t('volumeReversal.result')} {groupIndex + 1}：
                </div>
                <div className="array-display">
                  {params.arrayData.map((num, index) => {
                    const elementIndex = index + 1
                    const isInCombination = combination.some(
                      (idx) => parseInt(idx) === elementIndex
                    )
                    return (
                      <div
                        key={index}
                        className={`array-element ${
                          isInCombination ? 'highlight' : ''
                        }`}
                      >
                        <Tag
                          color={isInCombination ? 'red' : 'default'}
                          className="element-tag"
                        >
                          {num}
                        </Tag>
                        <span className="element-index">{elementIndex}</span>
                      </div>
                    )
                  })}
                </div>
                <div className="combination-info">
                  <span>{t('volumeReversal.elementIndices')}:</span>
                  {combination.map((idx) => (
                    <Tag key={idx} color="red">
                      #{idx}
                    </Tag>
                  ))}
                  <span style={{ marginLeft: '8px' }}>
                    {t('volumeReversal.values')}:{' '}
                    {combination
                      .map((idx) => params.arrayData[parseInt(idx) - 1])
                      .join(t('volumeReversal.plus'))}{' '}
                    {t('volumeReversal.equals')}{' '}
                    {combination.reduce(
                      (sum, idx) => sum + params.arrayData[parseInt(idx) - 1],
                      0
                    )}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="no-risk-container">
          <Result
            status="success"
            title={t('volumeReversal.noRiskDetected')}
            subTitle={`${t('volumeReversal.noRiskPart1')} (${t(
              'volumeReversal.arraySize'
            )}: ${params.arrayData.length}, ${t(
              'volumeReversal.checkDimension'
            )}: ${params.tradingVolume})${t('volumeReversal.noRiskPart2')}${
              params.tradingVolume
            }${t('volumeReversal.noRiskPart3')}`}
          />
        </div>
      )}
    </Card>
  )
}
