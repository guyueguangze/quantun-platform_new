import { createBrowserRouter, Navigate } from 'react-router-dom'
import MainLayout from '@/layouts/MainLayout'
import AdminLayout from '@/layouts/AdminLayout'
import Login from '@/views/Login'
import Register from '@/views/Register'
import Home from '@/views/Home'
import NotFound from '@/views/NotFound'

// 路由配置
const routes = [
  // 首页（不使用布局，导航栏在页面内部）
  {
    path: '/',
    element: <Navigate to="/home" replace />,
  },
  // 其他页面使用 MainLayout
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        path: 'home',
        element: <Home />,
      },
      // 量子线路
      {
        path: 'quantum-circuit',
        lazy: async () => {
          const { default: Component } = await import('@/views/QuantumCircuit')
          return { Component }
        },
      },
      // 量子金融 - 期权定价
      {
        path: 'quantum-finance',
        lazy: async () => {
          const { default: Component } = await import('@/views/QuantumFinance')
          return { Component }
        },
      },
      // 量子金融 - 投资组合优化
      {
        path: 'portfolio-optimization',
        lazy: async () => {
          const { default: Component } = await import(
            '@/views/PortfolioOptimization'
          )
          return { Component }
        },
      },
      // 量子金融 - 指数追踪
      {
        path: 'index-tracking',
        lazy: async () => {
          const { default: Component } = await import('@/views/IndexTracking')
          return { Component }
        },
      },
      // 量子金融 - 风险归因
      {
        path: 'risk-attribution',
        lazy: async () => {
          const { default: Component } = await import('@/views/RiskAttribution')
          return { Component }
        },
      },
      // 量子金融 - 倒量交易
      {
        path: 'volume-reversal',
        lazy: async () => {
          const { default: Component } = await import('@/views/VolumeReversal')
          return { Component }
        },
      },
      // 量子金融 - 数据降维
      {
        path: 'dimensionality-reduction',
        lazy: async () => {
          const { default: Component } = await import(
            '@/views/DimensionalityReduction'
          )
          return { Component }
        },
      },
      // IBMQ平台
      {
        path: 'QuantumCode',
        lazy: async () => {
          const { default: Component } = await import('@/views/QuantumCode')
          return { Component }
        },
      },
      {
        path: 'QuantumBenchmark',
        lazy: async () => {
          const { default: Component } = await import('@/views/QuantumBenchmark')
          return { Component }
        },
      },
      // 任务管理
      {
        path: 'task-manage',
        lazy: async () => {
          const { default: Component } = await import('@/views/TaskManage')
          return { Component }
        },
      },
      {
        path: 'stock-data-import',
        lazy: async () => {
          const { default: Component } = await import('@/views/StockDataImport')
          return { Component }
        },
      },
    ],
  },
  // 系统管理（使用 AdminLayout）
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/admin/users" replace />,
      },
      {
        path: 'dashboard',
        lazy: async () => {
          const { default: Component } = await import('@/views/Admin/Dashboard')
          return { Component }
        },
      },
      {
        path: 'users',
        lazy: async () => {
          const { default: Component } = await import('@/views/Admin/Users')
          return { Component }
        },
      },
      {
        path: 'config',
        lazy: async () => {
          const { default: Component } = await import('@/views/Admin/Config')
          return { Component }
        },
      },
    ],
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '*',
    element: <NotFound />,
  },
]

const router = createBrowserRouter(routes, {
  basename: '/quantumFinance',
  future: {
    v7_startTransition: true,
  },
})

export default router
