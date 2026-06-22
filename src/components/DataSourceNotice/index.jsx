import { Tag } from 'antd'
import {
  CloudServerOutlined,
  DatabaseOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons'
import './index.less'

export default function DataSourceNotice({
  title = '股票数据来源',
  description = '行情数据通过 YFinance 获取，证券数据从 MySQL 读取。',
}) {
  return (
    <div className="data-source-notice">
      <div className="source-copy">
        <InfoCircleOutlined />
        <span>{title}</span>
      </div>
      <div className="source-tags">
        <Tag icon={<CloudServerOutlined />} color="blue">
          YFinance
        </Tag>
        <Tag icon={<DatabaseOutlined />} color="cyan">
          MySQL
        </Tag>
      </div>
      <p>{description}</p>
    </div>
  )
}
