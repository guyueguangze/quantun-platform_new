import { Checkbox, Row, Col } from 'antd'
import { useTranslation } from 'react-i18next'
import './AlgorithmSelection.less'

const AlgorithmSelection = ({ selectedAlgorithms, onAlgorithmChange }) => {
  const { t } = useTranslation()

  const algorithms = [
    { label: t('optionPricing.algorithmBSM'), value: 'BSM' },
    { label: t('optionPricing.algorithmCMC'), value: 'CMC' },
    { label: t('optionPricing.algorithmQMC'), value: 'QMC' },
  ]

  return (
    <div className="algorithm-selection">
      <Checkbox.Group
        value={selectedAlgorithms}
        onChange={onAlgorithmChange}
        className="algorithm-checkboxes"
      >
        {algorithms.map((algo) => (
          <Col xs={24} sm={8} key={algo.value}>
            <div
              className={`algorithm-checkbox ${
                selectedAlgorithms.includes(algo.value) ? 'active' : ''
              }`}
            >
              <Checkbox value={algo.value}>{algo.label}</Checkbox>
            </div>
          </Col>
        ))}
      </Checkbox.Group>
    </div>
  )
}

export default AlgorithmSelection
