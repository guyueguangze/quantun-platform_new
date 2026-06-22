import { Table, Alert, Row, Col, Card, Statistic } from 'antd'
import { useTranslation } from 'react-i18next'
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  ApiOutlined,
} from '@ant-design/icons'
import PricingChart from './PricingChart'
import Circuit from '@/components/Circuit'
import './ResultDisplay.less'

const ResultDisplay = ({ results, optionType, circuitData }) => {
  const { t } = useTranslation()

  console.log('ResultDisplay接收到的结果:', results)
  console.log('ResultDisplay接收到的电路数据:', circuitData)

  // 兼容不同的命名格式
  let pricingResults = results?.pricingResults || results?.pricing_results || []

  // 如果 results 本身是数组，直接使用
  if (Array.isArray(results)) {
    pricingResults = results
  }
  // 如果 results 有 data 字段且为数组，使用 data
  else if (Array.isArray(results?.data)) {
    pricingResults = results.data
  }

  console.log('原始 pricingResults:', pricingResults)

  // 处理后端返回的复杂数据结构 - 转换为标准格式
  // 后端可能返回格式: [{circuitDepth: x, data: [{type, price, ...}]}]
  if (Array.isArray(pricingResults) && pricingResults.length > 0) {
    // 检查是否是复杂格式（包含 data 字段的对象）
    if (pricingResults[0]?.data && Array.isArray(pricingResults[0].data)) {
      console.log('检测到复杂数据格式，开始转换...')
      const transformedResults = []

      pricingResults.forEach((item) => {
        if (item.data && Array.isArray(item.data)) {
          item.data.forEach((dataItem) => {
            // 将 type 映射为 method
            const methodMap = {
              1: 'QAE',
              2: 'CMC',
              3: 'QMC',
              4: 'BSM',
            }

            transformedResults.push({
              method: methodMap[dataItem.type] || dataItem.type,
              price: dataItem.price || dataItem.value || 0,
              optionType: dataItem.optionType || dataItem.option_type,
              circuitDepth: item.circuitDepth,
              typeDesc: dataItem.typeDesc,
              ...dataItem,
            })
          })
        }
      })

      if (transformedResults.length > 0) {
        pricingResults = transformedResults
        console.log('转换后的 pricingResults:', pricingResults)
      }
    }
  }

  console.log('最终 pricingResults:', pricingResults)

  // 提取看涨和看跌期权的结果
  let callResults =
    results?.callResults ||
    pricingResults?.filter(
      (r) => r.optionType === 'call' || r.option_type === 'call'
    ) ||
    []
  let putResults =
    results?.putResults ||
    pricingResults?.filter(
      (r) => r.optionType === 'put' || r.option_type === 'put'
    ) ||
    []

  // // 临时硬编码价格用于演示
  // if (callResults.length > 0) {
  //   const baseCallPrice = 26.540492621622224
  //   const delta = 0.1
  //   callResults = callResults.map((item, index) => ({
  //     ...item,
  //     price: Number((baseCallPrice + index * delta).toFixed(18)),
  //   }))
  // }

  // if (putResults.length > 0) {
  //   const basePutPrice = 20.814922867692886
  //   const delta = 0.1
  //   putResults = putResults.map((item, index) => ({
  //     ...item,
  //     price: Number((basePutPrice + index * delta).toFixed(18)),
  //   }))
  // }

  console.log('callResults:', callResults)
  console.log('putResults:', putResults)

  // 检查是否同时有看涨和看跌的结果
  const hasCallResults = callResults.length > 0
  const hasPutResults = putResults.length > 0
  const hasBothResults = hasCallResults && hasPutResults

  // 如果结果中包含了期权类型，则使用对应的结果；否则使用全部结果
  const displayResults = pricingResults?.some(
    (r) => r.optionType || r.option_type
  )
    ? optionType === 'call'
      ? callResults
      : putResults
    : pricingResults

  console.log('displayResults:', displayResults)
  console.log('displayResults.length:', displayResults.length)
  console.log('hasBothResults:', hasBothResults)

  // 表格列定义
  const columns = [
    {
      title: t('optionPricing.method'),
      dataIndex: 'method',
      key: 'method',
      width: 200,
      render: (text) => {
        // 如果已经是描述性文字（如"QMC算法"），直接显示
        if (text && text.includes('算法')) {
          return text
        }

        // 否则进行映射
        const methodMap = {
          BSM: t('optionPricing.algorithmBSM'),
          CMC: t('optionPricing.algorithmCMC'),
          QMC: t('optionPricing.algorithmQMC'),
          QAE: t('optionPricing.algorithmQAE'),
          4: t('optionPricing.algorithmBSM'), // 兼容后端返回的算法编号
          2: t('optionPricing.algorithmCMC'),
          3: t('optionPricing.algorithmQMC'),
          1: t('optionPricing.algorithmQAE'),
        }
        return methodMap[text] || text
      },
    },
    {
      title: t('optionPricing.price'),
      dataIndex: 'price',
      key: 'price',
      width: 150,
      render: (value) => (
        <span className="price-value">
          {typeof value === 'number' ? value.toFixed(4) : value}
        </span>
      ),
    },
  ]

  // 计算统计信息
  const bsmPrice = displayResults.find(
    (r) =>
      r.method === 'BSM' ||
      r.method === '4' ||
      (r.method && r.method.includes('BSM'))
  )?.price
  const qmcPrice = displayResults.find(
    (r) =>
      r.method === 'QMC' ||
      r.method === '3' ||
      (r.method && r.method.includes('QMC'))
  )?.price

  // 兼容不同的命名格式
  const quantumAdvantage =
    results?.quantumAdvantage || results?.quantum_advantage
  const speedup = quantumAdvantage?.speedup

  return (
    <div className="result-display">
      {/* 量子电路图区域 */}
      {circuitData && circuitData.circuitGates && (
        <div className="quantum-circuit-section">
          <Card
            className="quantum-circuit-card"
            title={
              <span>
                <ApiOutlined style={{ marginRight: 8 }} />
                {t('optionPricing.quantumCircuit') || '量子电路图'}
              </span>
            }
            bordered
            style={{
              minHeight: 300,
              background: '#fafafa',
              marginBottom: 24,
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
              <Circuit
                circuitGates={circuitData.circuitGates}
                lineNumber={circuitData.numQubits}
                previewMode={true}
              />
            </div>
          </Card>

          {/* 电路信息统计 */}
          {/* <Row gutter={16} style={{ marginBottom: 24 }}>
            {circuitData.numQubits && (
              <Col span={6}>
                <Statistic
                  title={t('optionPricing.numQubits') || '量子比特数'}
                  value={circuitData.numQubits}
                  prefix={<ApiOutlined />}
                />
              </Col>
            )}
            {(circuitData.circuitDepth || circuitData.numColumns) && (
              <Col span={6}>
                <Statistic
                  title={t('optionPricing.circuitDepth') || '电路深度'}
                  value={circuitData.circuitDepth || circuitData.numColumns}
                  prefix={<ApiOutlined />}
                />
              </Col>
            )}
            {circuitData.gateCount && (
              <Col span={6}>
                <Statistic
                  title={t('optionPricing.gateCount') || '门数量'}
                  value={circuitData.gateCount}
                  prefix={<ApiOutlined />}
                />
              </Col>
            )}
            {circuitData.shots && (
              <Col span={6}>
                <Statistic
                  title={t('optionPricing.shots') || '测量次数'}
                  value={circuitData.shots}
                  prefix={<ApiOutlined />}
                />
              </Col>
            )}
          </Row> */}
        </div>
      )}

      {/* 如果同时有看涨和看跌的结果，显示两个图表 */}
      {hasBothResults ? (
        <div className="dual-charts-container">
          <div className="chart-section">
            <div className="chart-title">
              <h3 style={{ margin: 0, color: '#cf1322' }}>
                <ArrowUpOutlined style={{ marginRight: 8 }} />
                {t('optionPricing.callOption')}
              </h3>
            </div>
            <PricingChart pricingResults={callResults} showTitle={false} />
          </div>
          <div className="chart-section">
            <div className="chart-title">
              <h3 style={{ margin: 0, color: '#3f8600' }}>
                <ArrowDownOutlined style={{ marginRight: 8 }} />
                {t('optionPricing.putOption')}
              </h3>
            </div>
            <PricingChart pricingResults={putResults} showTitle={false} />
          </div>
        </div>
      ) : (
        <>
          {/* 期权定价结果图表 */}
          {displayResults.length > 0 && (
            <PricingChart pricingResults={displayResults} />
          )}

          {/* 统计卡片 */}
          {displayResults.length > 0 && (
            <Row gutter={16} className="statistics-row">
              <Col span={8}>
                <Card>
                  <Statistic
                    title={t('optionPricing.optionType')}
                    value={
                      optionType === 'call'
                        ? t('optionPricing.callOption')
                        : t('optionPricing.putOption')
                    }
                    valueStyle={{
                      color: optionType === 'call' ? '#cf1322' : '#3f8600',
                    }}
                    prefix={
                      optionType === 'call' ? (
                        <ArrowUpOutlined />
                      ) : (
                        <ArrowDownOutlined />
                      )
                    }
                  />
                </Card>
              </Col>

              {bsmPrice !== undefined && (
                <Col span={8}>
                  <Card>
                    <Statistic
                      title="BSM Price"
                      value={bsmPrice}
                      precision={4}
                      valueStyle={{ color: '#1890ff' }}
                    />
                  </Card>
                </Col>
              )}

              {qmcPrice !== undefined && (
                <Col span={8}>
                  <Card>
                    <Statistic
                      title="QMC Price"
                      value={qmcPrice}
                      precision={4}
                      valueStyle={{ color: '#52c41a' }}
                    />
                  </Card>
                </Col>
              )}
            </Row>
          )}
        </>
      )}

      {/* 结果表格 */}
      {hasBothResults ? (
        <div className="results-table">
          <h4 style={{ marginBottom: 16, fontSize: 16, fontWeight: 600 }}>
            完整结果对比
          </h4>
          <div className="dual-tables-container">
            <div className="table-section">
              <h5 style={{ marginBottom: 12, color: '#cf1322' }}>
                <ArrowUpOutlined style={{ marginRight: 8 }} />
                {t('optionPricing.callOption')}
              </h5>
              <Table
                columns={columns}
                dataSource={callResults.map((item, index) => ({
                  ...item,
                  key: `call-${index}`,
                }))}
                pagination={false}
                size="small"
                bordered
              />
            </div>
            <div className="table-section">
              <h5 style={{ marginBottom: 12, color: '#3f8600' }}>
                <ArrowDownOutlined style={{ marginRight: 8 }} />
                {t('optionPricing.putOption')}
              </h5>
              <Table
                columns={columns}
                dataSource={putResults.map((item, index) => ({
                  ...item,
                  key: `put-${index}`,
                }))}
                pagination={false}
                size="small"
                bordered
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="results-table">
          <Table
            columns={columns}
            dataSource={displayResults.map((item, index) => ({
              ...item,
              key: index,
            }))}
            pagination={false}
            size="small"
            bordered
          />
        </div>
      )}

      {/* 量子优势分析 */}
      {quantumAdvantage && (
        <div className="quantum-advantage">
          <h4>{t('optionPricing.quantumAdvantage')}</h4>
          <Alert
            message={quantumAdvantage.title || 'Quantum Advantage'}
            description={
              <div>
                <p>{quantumAdvantage.description}</p>
                {speedup && (
                  <p className="speedup-info">
                    <strong>Speedup: </strong>
                    <span className="speedup-value">{speedup}x</span>
                  </p>
                )}
              </div>
            }
            type={quantumAdvantage.type || 'success'}
            showIcon
          />
        </div>
      )}
    </div>
  )
}

export default ResultDisplay
