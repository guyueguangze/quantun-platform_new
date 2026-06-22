import { Card, Typography } from 'antd'
import { useTranslation } from 'react-i18next'

const { Title } = Typography

const IBMQC = () => {
  const { t } = useTranslation()

  return (
    <div>
      <Title level={2}>{t('menu.ibmqc')}</Title>
      <Card>
        <p>IBM Quantum Cloud Platform - Coming Soon</p>
      </Card>
    </div>
  )
}

export default { Component: IBMQC }
