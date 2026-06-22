import { useTranslation } from 'react-i18next'
import './index.less'
import banner1 from '../../assets/images/banner1.png'
import banner1Bg from '../../assets/images/banner1Bg.png'

const Description = () => {
  const { t } = useTranslation()

  return (
    <div className="description-banner">
      <div className="description-content">
        <div className="description-title">{t('home.mainTitle')}</div>
        <div className="description-subtitle">{t('home.mainDesc')}</div>
      </div>
    </div>
  )
}

export default Description
