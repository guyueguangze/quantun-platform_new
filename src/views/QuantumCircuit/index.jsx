import { Card, Typography } from 'antd'
import { useTranslation } from 'react-i18next'

const { Title } = Typography

const QuantumCircuit = () => {
  const { t } = useTranslation()

  return (
    <div>
      <Title level={2}>{t('menu.quantumCircuit')}</Title>
      <Card>
        <p>Quantum Circuit Editor - Coming Soon</p>
      </Card>
    </div>
  )
}

export default { Component: QuantumCircuit }
