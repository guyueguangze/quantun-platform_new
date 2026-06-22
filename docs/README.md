# 文档目录

本目录包含 Quantum Financial Platform 新版本的相关文档。

## 文档列表

- [PORTFOLIO_OPTIMIZATION.md](./PORTFOLIO_OPTIMIZATION.md) - 投资组合优化功能实现说明

## 项目结构

```
quantun-platform_new/
├── src/
│   ├── api/                    # API 接口
│   ├── assets/                 # 静态资源
│   ├── components/             # 公共组件
│   ├── layouts/                # 布局组件
│   ├── locales/                # 国际化文件
│   ├── router/                 # 路由配置
│   ├── store/                  # 状态管理
│   ├── utils/                  # 工具函数
│   └── views/                  # 页面组件
│       ├── Home/               # 首页
│       ├── Login/              # 登录页
│       ├── Register/           # 注册页
│       ├── QuantumCircuit/     # 量子线路
│       ├── QuantumFinance/     # 期权定价
│       ├── PortfolioOptimization/  # 投资组合优化 (新增)
│       ├── IBMQC/              # IBMQ平台
│       ├── TaskManage/         # 任务管理
│       └── Admin/              # 后台管理
├── public/                     # 公共文件
├── docs/                       # 文档
└── package.json                # 项目依赖

```

## 技术栈

- React 18
- Vite
- Ant Design
- ECharts 5
- React Router v6
- React i18next
- Zustand (状态管理)

## 开发指南

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm run dev
```

### 构建生产版本
```bash
npm run build
```

### 代码检查
```bash
npm run lint
```

## 功能模块

### 已实现功能
1. ✅ 用户系统（登录/注册/权限管理）
2. ✅ 量子线路编辑器
3. ✅ 期权定价算法（欧式期权）
4. ✅ 投资组合优化算法
5. ✅ IBMQ 平台集成
6. ✅ 任务管理
7. ✅ 后台管理（用户管理/系统配置）
8. ✅ 多语言支持（中文/英文）

### 待实现功能
1. ⏳ 倒量交易算法
2. ⏳ 数据降维算法
3. ⏳ 更多量子算法...

## 相关链接

- [项目主 README](../README.md)
- [投资组合优化文档](./PORTFOLIO_OPTIMIZATION.md)

## 贡献指南

如需添加新功能或修改现有功能，请参考已有的模块结构和代码风格。

## 许可证

Copyright 1999-2024 HUNDSUN. All rights reserved.

