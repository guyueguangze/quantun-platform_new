import { useTranslation } from 'react-i18next'
import './index.less'

const Footer = ({ children }) => {
  const { t } = useTranslation()

  return (
    <div className="footer-wrapper">
      <div className="footer-content">{children}</div>
      <div className="copyright">{t('home.copyright')}</div>
    </div>
  )
}

export default Footer
