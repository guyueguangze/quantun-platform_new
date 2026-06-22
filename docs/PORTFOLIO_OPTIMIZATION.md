# 投资组合优化功能实现说明

## 概述

本文档说明了在 `quantun-platform_new` 项目中实现的投资组合优化功能，该功能参考了 `quantun-platform` 项目，并将其从 Vue.js 转换为 React 实现。

## 功能模块

### 1. 主页面 (PortfolioOptimization)
- **文件位置**: `src/views/PortfolioOptimization/index.jsx`
- **功能**: 
  - 整合所有子模块
  - 管理算法运行流程
  - 处理参数提交和结果展示
  - 轮询任务执行状态

### 2. 数据准备组件 (DataPrepare)
- **文件位置**: `src/views/PortfolioOptimization/DataPrepare.jsx`
- **功能**:
  - 证券搜索功能（支持实时搜索）
  - 多选证券添加
  - 证券列表展示（表格形式）
  - 删除和重置功能

### 3. 模块选择组件 (ModuleSelect)
- **文件位置**: `src/views/PortfolioOptimization/ModuleSelect.jsx`
- **功能**:
  - Scale Model 模块选择（模块1/模块2）
  - Lambda Model 模块选择（模块1/模块2）

### 4. 参数设置组件 (ParamSetting)
- **文件位置**: `src/views/PortfolioOptimization/ParamSetting.jsx`
- **功能**:
  - 相位量子比特数配置（范围：1-20）
  - 精度参数配置（范围：0.0001-0.1）

### 5. 结果展示组件 (ResultDisplay)
- **文件位置**: `src/views/PortfolioOptimization/ResultDisplay.jsx`
- **功能**:
  - **优化投资组合权重图表**:
    - 支持切换显示交易量/优化权重
    - 使用 ECharts 绘制柱状图
    - 多彩配色方案
  - **回测收益对比图表**:
    - 支持选择回测时长（30/60/90天）
    - 使用 ECharts 绘制折线图
    - 对比不同策略的收益表现

## API 接口

### 新增 API 函数
在 `src/api/quantum.js` 中添加了以下接口：

```javascript
// 搜索证券信息
export const getSecurityInfo = (params) => {...}

// 回测收益对比
export const profitCompare = (params) => {...}
```

## 国际化支持

在 `src/locales/zh-CN.json` 和 `src/locales/en-US.json` 中添加了完整的中英文翻译：

- `portfolioOptimization.title`: 投资组合优化 / Portfolio Optimization
- `portfolioOptimization.dataPrepare`: 数据准备与选择 / Data Preparation & Selection
- `portfolioOptimization.moduleSelect`: 优化模块选择 / Optimization Module Selection
- 等等...

## 路由配置

在 `src/router/index.jsx` 中添加了新路由：

```javascript
{
  path: 'portfolio-optimization',
  lazy: () => import('@/views/PortfolioOptimization'),
}
```

## Home 页面集成

修改了 `src/views/Home/index.jsx` 中的 `jumpDetail` 函数，使投资组合优化卡片点击后跳转到正确的页面：

```javascript
case 'portfolioOptimization':
  navigate('/portfolio-optimization')
  break
```

## 技术栈

- **UI 框架**: Ant Design (antd)
- **图表库**: ECharts 5
- **状态管理**: React Hooks (useState, useEffect, useRef)
- **国际化**: react-i18next
- **样式**: Less
- **路由**: React Router v6

## 数据流程

1. 用户在数据准备模块选择证券
2. 用户配置优化模块（Scale Model 和 Lambda Model）
3. 用户设置算法参数
4. 点击运行按钮，提交参数到后端
5. 前端轮询检查任务状态
6. 任务完成后获取结果并展示：
   - 优化投资组合权重图表
   - 回测收益对比图表

## 布局设计

### 页面结构（v2.0 更新）

新版本采用了更合理的左右两栏布局：

- **页面头部**：
  - 页面标题和算法介绍（全宽）
  - 操作流程步骤展示（全宽）

- **主要内容区域**（左右两栏）：
  - **左侧面板**（50%）：参数配置区
    - 当前配置摘要（可展开/收起）
    - 详细配置面板（可展开查看）
    - 运行按钮（底部固定）
    - 支持内部滚动

  - **右侧面板**（50%）：优化结果区
    - 运行状态显示
    - 结果图表展示
    - 支持内部滚动

### 布局示意图

#### 大屏设备（≥768px）- 左右两栏布局
```
┌────────────────────────────────────────────────┐
│           页面标题和算法介绍（全宽）            │
├────────────────────────────────────────────────┤
│              操作流程步骤展示（全宽）           │
├──────────────────┬──────────────────────────────┤
│                  │                              │
│   左侧面板        │     右侧面板                 │
│  (参数配置)       │   (优化结果)                 │
│                  │                              │
│ - 数据准备        │ - 运行状态/进度条            │
│ - 模块选择        │ - 优化权重图表               │
│ - 参数设置        │ - 回测收益对比图表           │
│ - [详细配置]      │ - 无结果提示                 │
│                  │                              │
│ [运行优化]       │                              │
│                  │                              │
└──────────────────┴──────────────────────────────┘
```

#### 小屏设备（<768px）- 上下堆叠布局
```
┌────────────────────────┐
│ 页面标题和算法介绍      │
├────────────────────────┤
│  操作流程步骤展示       │
├────────────────────────┤
│    左侧面板             │
│   (参数配置)            │
│                        │
│  - 数据准备             │
│  - 模块选择             │
│  - 参数设置             │
│  [运行优化]            │
├────────────────────────┤
│    右侧面板             │
│   (优化结果)            │
│                        │
│  - 运行状态/进度条      │
│  - 优化权重图表         │
│  - 回测收益对比图表     │
└────────────────────────┘
```

### 响应式断点设置

| 屏幕尺寸 | 应用场景 | 布局 |
|---------|--------|------|
| < 768px | 手机、平板竖屏 | 上下堆叠（全宽） |
| ≥768px | 平板横屏、小桌面 | **左右两栏（各50%）** |
| ≥992px | 标准桌面 | 左右两栏（各50%） |
| ≥1200px | 大屏显示 | 左右两栏（各50%） |

### 面板特性

**左侧参数配置面板**：
- 宽度：屏幕的 50%（768px+ 时）
- 内容包括参数摘要和详细配置
- 支持内部滚动（当内容超过视口高度时）
- 底部有"运行优化"按钮（固定）

**右侧结果展示面板**：
- 宽度：屏幕的 50%（768px+ 时）
- 实时显示算法运行状态和结果
- 支持内部滚动
- 与左侧面板高度自适应

### 交互优化

1. **参数配置**在左侧，用户可以逐步设置
2. **优化结果**在右侧，运行时实时显示进度和结果
3. 两个面板都支持独立滚动，不相互影响
4. 运行按钮始终可见，便于用户操作

## 后端接口格式

### 提交参数格式
```json
{
  "param": "{
    \"type\": \"11\",
    \"scaleModel\": 1,
    \"lambdaModel\": 2,
    \"vcScode\": \"code1,code2,code3\",
    \"phaseQubitsNumber\": 1,
    \"epsi\": 0.0001
  }"
}
```

### 返回结果格式
```json
{
  "data": [
    {
      "vcName": "证券名称",
      "weight": 100,
      "weightFlag": 0  // 0: 交易量, 1: 优化权重
    }
  ]
}
```

## 与原项目的差异

| 特性 | quantun-platform (Vue) | quantun-platform_new (React) |
|------|------------------------|------------------------------|
| 模板保存功能 | ✅ 支持 | ❌ 暂未实现 |
| 核心算法功能 | ✅ | ✅ |
| 图表展示 | ✅ | ✅ |
| 响应式布局 | ✅ | ✅ |
| 国际化 | ✅ | ✅ |

## 待优化项

1. **模板功能**: 可以添加参数模板的保存和应用功能
2. **错误处理**: 增强网络请求的错误处理和用户提示
3. **加载状态**: 优化各个模块的加载状态展示
4. **数据验证**: 添加更完善的表单验证

## 文件清单

```
src/views/PortfolioOptimization/
├── index.jsx                  # 主页面
├── index.less                 # 主页面样式
├── DataPrepare.jsx           # 数据准备组件
├── DataPrepare.less          # 数据准备样式
├── ModuleSelect.jsx          # 模块选择组件
├── ModuleSelect.less         # 模块选择样式
├── ParamSetting.jsx          # 参数设置组件
├── ParamSetting.less         # 参数设置样式
├── ResultDisplay.jsx         # 结果展示组件
└── ResultDisplay.less        # 结果展示样式
```

## 使用方式

1. 访问首页，点击"投资组合优化"卡片
2. 或直接访问 `/portfolio-optimization` 路由
3. 按照页面提示完成配置和运行

## 依赖项

确保项目已安装以下依赖：
- `antd`: UI 组件库
- `echarts`: 图表库
- `react-i18next`: 国际化
- `react-router-dom`: 路由管理

## 总结

投资组合优化功能已完整迁移到新项目中，保持了原有功能的完整性，并采用了 React 现代化的开发方式。所有组件都经过 ESLint 检查，无错误和警告。

