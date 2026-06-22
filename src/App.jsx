import { useLayoutEffect } from 'react'
import { RouterProvider } from 'react-router-dom'
import { ConfigProvider, App as AntApp } from 'antd'
import router from '@/router'
import { setAntdFeedbackApi } from '@/utils/antdFeedback'
import './App.css'

const FeedbackBridgeContent = () => {
  const { message, modal } = AntApp.useApp()

  useLayoutEffect(() => {
    setAntdFeedbackApi({ message, modal })

    return () => {
      setAntdFeedbackApi()
    }
  }, [message, modal])

  return <RouterProvider router={router} />
}

const FeedbackBridge = () => (
  <AntApp>
    <FeedbackBridgeContent />
  </AntApp>
)

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#1890ff',
          borderRadius: 6,
        },
      }}
    >
      <FeedbackBridge />
    </ConfigProvider>
  )
}

export default App
