# Quantum Platform

A comprehensive platform for quantum computing research and applications built with React and Ant Design.

## 技术栈

- **React 19** - UI 框架
- **Ant Design 5** - UI 组件库
- **Vite** - 构建工具
- **React Router** - 路由管理
- **Zustand** - 状态管理
- **i18next** - 国际化
- **Axios** - HTTP 请求
- **Less** - CSS 预处理器

## 项目结构

```
src/
├── api/              # API 接口
├── assets/           # 静态资源
├── components/       # 公共组件
├── layouts/          # 布局组件
├── locales/          # 国际化配置
├── router/           # 路由配置
├── store/            # 状态管理
├── utils/            # 工具函数
├── views/            # 页面组件
├── App.jsx           # 应用入口组件
└── main.jsx          # 应用入口文件
```

## 安装依赖

```bash
npm install
```

## 开发

```bash
npm run dev
```

应用将在 http://localhost:3000 启动

## 构建

```bash
npm run build
```

## 功能特性

- ✅ 用户认证（登录/注册）
- ✅ 国际化支持（中文/英文）
- ✅ 响应式布局
- ✅ 路由权限控制
- ✅ 统一的 API 请求封装
- ✅ 主题配置
- ✅ 量子金融应用
  - ✅ 欧式期权定价（支持 BSM、经典蒙特卡洛、量子蒙特卡洛算法）
- 🚧 量子线路编辑器
- 🚧 IBMQ 云平台集成
- 🚧 任务管理系统
- 🚧 系统管理功能

## 配置说明

### API 代理

在 `vite.config.js` 中配置后端 API 代理：

```javascript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,
    }
  }
}
```

### 路径别名

项目已配置以下路径别名：

- `@` -> `src/`
- `@components` -> `src/components/`
- `@views` -> `src/views/`
- `@api` -> `src/api/`
- `@utils` -> `src/utils/`
- `@assets` -> `src/assets/`
- `@store` -> `src/store/`
- `@hooks` -> `src/hooks/`

## 许可证

MIT

