import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Input } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import Description from '../../components/Description'
import Footer from '../../components/Footer'
import './index.less'

import image1 from '../../assets/images/image1.png'
import image2 from '../../assets/images/image2.png'
import image3 from '../../assets/images/image3.png'
import image4 from '../../assets/images/image4.png'

const Home = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchValue, setSearchValue] = useState('')

  const algorithmList = useMemo(
    () => [
      {
        id: 'portfolioOptimization',
        backgroundImage: 'linear-gradient(118deg, #E58C2D 0%, #CB372F 100%)',
        name: t('algorithms.portfolioOptimization'),
        desc: t('algorithms.portfolioDesc'),
        bgImage: image2,
      },
      {
        id: 'indexTracking',
        backgroundImage: 'linear-gradient(118deg, #E58C2D 0%, #CB372F 100%)',
        name: t('algorithms.indexTracking'),
        desc: t('algorithms.indexTrackingDesc'),
        bgImage: image2,
      },
      {
        id: 'dimensionalityReduction',
        backgroundImage: 'linear-gradient(118deg, #E58C2D 0%, #CB372F 100%)',
        name: t('algorithms.dimensionalityReduction'),
        desc: t('algorithms.dimensionalityReductionDesc'),
        bgImage: image4,
      },
      {
        id: 'volumeReversal',
        backgroundImage: 'linear-gradient(118deg, #1D56D6 0%, #07966A 100%)',
        name: t('algorithms.volumeReversal'),
        desc: t('algorithms.volumeReversalDesc'),
        bgImage: image3,
      },
      {
        id: 'european',
        backgroundImage: 'linear-gradient(118deg, #1D56D6 0%, #07966A 100%)',
        name: t('algorithms.euroOptVal'),
        desc: t('algorithms.europeanDesc'),
        bgImage: image1,
      },
    ],
    [t]
  )

  const displayAlgorithmList = useMemo(() => {
    const keyword = searchValue.trim().toLowerCase()
    if (!keyword) return algorithmList

    return algorithmList.filter((item) =>
      String(item.name).toLowerCase().includes(keyword)
    )
  }, [algorithmList, searchValue])

  const jumpDetail = (item) => {
    if (item.disabled) return

    switch (item.id) {
      case 'european':
        navigate('/quantum-finance')
        break
      case 'portfolioOptimization':
        navigate('/portfolio-optimization')
        break
      case 'volumeReversal':
        navigate('/volume-reversal')
        break
      case 'dimensionalityReduction':
        navigate('/dimensionality-reduction')
        break
      case 'riskAttribution':
        navigate('/risk-attribution')
        break
      case 'indexTracking':
        navigate('/index-tracking')
        break
      default:
        navigate(`/quantum-finance?id=${item.id}`)
    }
  }

  return (
    <div className="home-page">
      <Footer>
        <Description />
        <div className="algorithm-wrap">
          <div className="auto-width">
            <div className="search-header">
              <div className="category-tag">
                <span className="category-text">{t('home.algorthmCate')}</span>
              </div>
              <div className="search-box">
                <Input
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                  placeholder={`${t('common.search')}${t('quantum.algorithm')}`}
                  allowClear
                  onClear={() => setSearchValue('')}
                  prefix={<SearchOutlined style={{ color: '#9CA3AF' }} />}
                  className="custom-search-input"
                />
              </div>
            </div>

            {displayAlgorithmList.length > 0 ? (
              <div className="algorithm-grid">
                {displayAlgorithmList.map((item) => (
                  <div
                    key={item.id}
                    className="algorithm-card"
                    style={{ backgroundImage: item.backgroundImage }}
                    onClick={() => jumpDetail(item)}
                  >
                    <img
                      src={item.bgImage}
                      alt=""
                      className="algorithm-bg-image"
                    />
                    <div className="algorithm-name">{item.name}</div>
                    <div className="hover-layer">
                      <div className="hover-name">{item.name}</div>
                      <div className="hover-desc">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-data">
                <div className="no-data-content">
                  <div className="no-data-img"></div>
                  <span className="no-data-text">{t('home.noData')}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </Footer>
    </div>
  )
}

export default Home
