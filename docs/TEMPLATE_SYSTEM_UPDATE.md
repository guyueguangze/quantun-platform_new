# 投资组合优化模板系统更新说明

## 更新概述

参考旧版本 `quantun-platform` 的实现，为新版本的投资组合优化模块添加了完整的模板管理系统。模板系统支持通过接口动态获取、保存和应用配置模板。

## 主要变更

### 1. API 接口扩展 (`src/api/index.js`)

新增了以下模板管理相关的 API 接口：

```javascript
// 保存模板
export function saveTemplate(data)

// 获取模板列表
export function getTemplates(params)

// 删除模板
export function delTemplate(data)

// 搜索证券（从 quantum.js 移至通用 API）
export function getSecurityInfo(params)
```

### 2. 创建通用模板组件 (`src/views/PortfolioOptimization/ParamTemplate.jsx`)

新建了一个可复用的模板管理组件，功能包括：
- 从后端获取模板列表
- 保存当前配置为模板
- 应用已保存的模板
- 删除模板
- 支持自定义列配置和数据处理方法

**使用示例：**
```jsx
<ParamTemplate
  ref={templateRef}
  type={11}  // 模板类型（11: 数据准备, 12: 参数配置）
  columns={templateColumns}
  onApply={handleApplyTemplate}
  onSaving={setSavingTemplate}
/>
```

### 3. 数据准备组件更新 (`src/views/PortfolioOptimization/DataPrepare.jsx`)

**更新内容：**
- 采用左右分栏布局：
  - 左侧：证券选择和已选证券表格
  - 右侧：模板列表（集成 ParamTemplate 组件）
- 支持保存当前选择的证券列表为模板
- 支持从模板快速恢复证券选择
- 使用 Card 组件增强视觉效果

**主要功能：**
- `handleSaveTemplate()` - 保存当前证券列表
- `handleApplyTemplate()` - 应用模板中的证券列表
- 模板数据包含：证券名称（显示）、证券列表（实际数据）

### 4. 参数配置组件更新 (`src/views/PortfolioOptimization/ParamSetting.jsx`)

**更新内容：**
- 参考旧版本的 `configParams` 方式，使用配置数组定义参数
- 采用左右分栏布局：
  - 左侧：参数配置表单（InputNumber + Slider）
  - 右侧：参数模板列表
- 支持保存和应用参数配置模板
- 每个参数支持滑动条调节

**参数配置结构：**
```javascript
const paramConfig = [
  {
    id: 'phaseQubitsNumber',
    name: 'phaseQubitsNumber',
    label: t('portfolioOptimization.phaseQubitsNumber'),
    min: 1,
    max: 20,
    step: 1,
    precision: 0,
    initValue: 1,
  },
  // ...更多参数
]
```

### 5. 主页面简化 (`src/views/PortfolioOptimization/index.jsx`)

**简化内容：**
- 移除了集中式的模板抽屉（Drawer）
- 将模板管理功能下放到各个子组件中
- 简化了主页面的状态管理
- 移除了不必要的模板相关状态和方法

### 6. 国际化支持

**中文翻译 (`src/locales/zh-CN.json`)：**
- 新增：`common.deleteSuccess` - "删除成功"
- 新增：`optionPricing.use` - "使用"

**英文翻译 (`src/locales/en-US.json`)：**
- 新增：`common.deleteSuccess` - "Deleted successfully"
- 新增：`optionPricing.use` - "Use"

## 模板类型说明

系统使用 `type` 参数区分不同的模板类别：

| Type | 说明 | 组件 |
|------|------|------|
| 11 | 数据准备与选择模板 | DataPrepare |
| 12 | 参数配置模板 | ParamSetting |

## 数据流程

### 保存模板流程

1. 用户在组件中配置参数/选择证券
2. 点击"保存模板"按钮
3. 组件通过 ref 调用 `ParamTemplate.saveTemplate(data)`
4. ParamTemplate 将数据转为 JSON 并调用 `saveTemplate` API
5. 成功后刷新模板列表

### 应用模板流程

1. 用户在模板列表中点击"使用"
2. ParamTemplate 触发 `onApply` 回调，传递模板数据
3. 父组件接收数据并更新状态
4. UI 自动刷新显示模板数据

## 技术特点

### 1. 配置驱动的 UI 渲染
- 参数配置通过数组定义，类似旧版本的 `configParams`
- 支持动态渲染表单项
- 易于扩展和维护

### 2. 组件化设计
- `ParamTemplate` 可复用于不同场景
- 通过 props 自定义列配置和行为
- 使用 `forwardRef` 暴露方法给父组件

### 3. 数据处理灵活性
- 支持自定义 `dealMethod` 处理显示文本
- 自动清理多余的显示字段（Txt 后缀）
- JSON 序列化/反序列化处理

### 4. 用户体验优化
- 左右分栏布局，操作与预览分离
- Loading 状态提示
- 操作成功/失败消息提示
- Disable 状态控制（如：无数据时禁用保存）

## 与旧版本的对比

| 特性 | 旧版本 (Vue) | 新版本 (React) |
|------|-------------|----------------|
| 模板管理 | paramSet.vue + ParamTemplate.vue | ParamTemplate.jsx |
| 数据准备 | dataPrepare.vue | DataPrepare.jsx (集成模板) |
| 参数配置 | paramSetting.vue | ParamSetting.jsx (集成模板) |
| 布局方式 | 绝对定位 | Flex + Grid (antd) |
| API 调用 | httpCamel | axios (request) |
| 状态管理 | data + methods | useState + useRef |

## 使用示例

### 在新组件中使用模板系统

```jsx
import { useRef, useState } from 'react'
import ParamTemplate from './ParamTemplate'

function MyComponent() {
  const templateRef = useRef(null)
  const [savingTemplate, setSavingTemplate] = useState(false)
  const [myData, setMyData] = useState({ param1: 1, param2: 2 })

  const handleSaveTemplate = () => {
    if (templateRef.current) {
      templateRef.current.saveTemplate(myData)
    }
  }

  const handleApplyTemplate = (data) => {
    setMyData(data)
  }

  const templateColumns = [
    { title: '参数1', key: 'param1' },
    { title: '参数2', key: 'param2' },
  ]

  return (
    <div>
      {/* 左侧：配置表单 */}
      <div>
        {/* 表单内容 */}
        <button onClick={handleSaveTemplate}>保存模板</button>
      </div>

      {/* 右侧：模板列表 */}
      <ParamTemplate
        ref={templateRef}
        type={13}  // 自定义类型
        columns={templateColumns}
        onApply={handleApplyTemplate}
        onSaving={setSavingTemplate}
      />
    </div>
  )
}
```

## 后端接口要求

### 保存模板
```
POST /janus/template/save
Content-Type: application/json

{
  "type": 11,
  "param": "{\"names\":\"证券1,证券2\",\"list\":[...]}"
}
```

### 查询模板
```
GET /janus/template/query?type=11

Response:
[
  {
    "id": 1,
    "type": 11,
    "param": "{...}",
    "createTime": "2024-01-01 12:00:00"
  }
]
```

### 删除模板
```
POST /janus/template/delete
Content-Type: application/json

{
  "id": 1
}
```

## 注意事项

1. **模板类型唯一性**：确保不同模块使用不同的 type 值
2. **数据序列化**：复杂数据结构需要正确的 JSON 序列化
3. **权限控制**：后端需要实现用户级别的模板隔离
4. **性能考虑**：大量模板数据建议添加分页或搜索功能
5. **数据校验**：应用模板时需要校验数据有效性

## 待优化项

1. 添加模板搜索和过滤功能
2. 支持模板重命名
3. 添加模板分享功能
4. 支持模板导入/导出
5. 添加模板使用统计

## 总结

本次更新成功将旧版本的模板系统迁移到新版本，并进行了以下改进：
- ✅ 更清晰的组件化设计
- ✅ 更好的代码复用性
- ✅ 更优秀的用户体验
- ✅ 与 React 生态的无缝集成
- ✅ 完整的国际化支持

模板系统现已完全集成到"数据准备与选择"和"参数配置"模块中，用户可以方便地保存、管理和复用常用配置。

