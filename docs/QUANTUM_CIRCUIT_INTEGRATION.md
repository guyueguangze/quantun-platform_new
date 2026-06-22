# 量子金融模块 - 量子电路图集成

## 更新日期
2025-01-28

## 概述
在量子金融（期权定价）模块中集成量子电路图显示功能，展示 QMC 算法执行时的量子电路结构。

## 功能特性

### 1. 量子电路图显示
- ✅ 解析后端返回的 QASM 代码
- ✅ 使用 quantum-circuit.min.js 库将 QASM 转换为可视化电路图
- ✅ 显示电路的关键信息（量子比特数、电路深度、门数量、测量次数）
- ✅ 支持横向滚动查看完整电路图

### 2. 布局优化
- ✅ 预留专门的量子电路图展示区域
- ✅ 减小柱状图高度（从 350px 调整为 280px）
- ✅ 采用渐变背景和卡片式设计
- ✅ 响应式布局，适配不同屏幕尺寸

### 3. 数据处理流程
```
后端返回数据 → 解析 qasm 字段 → convertQasmToCircuitData() → 生成电路数据 → Circuit 组件渲染
```

## 技术实现

### 修改的文件

#### 1. `index.jsx` (主组件)
**新增功能：**
- 导入 `convertQasmToCircuitData` 工具函数
- 添加 `circuitData` 状态管理
- 在 `getResult` 中解析 qasm 数据
- 将电路数据传递给 `ResultDisplay` 组件

**关键代码：**
```jsx
import { convertQasmToCircuitData } from '@/utils/quantumCircuit'

const [circuitData, setCircuitData] = useState(null)

// 处理量子电路图数据
if (Array.isArray(parsedData) && parsedData.length > 0) {
  const firstItem = parsedData[0]
  if (firstItem.qasm) {
    const circuitResult = await convertQasmToCircuitData(firstItem.qasm)
    if (circuitResult.success) {
      setCircuitData({
        circuitGates: circuitResult.circuitGates,
        numQubits: circuitResult.numQubits,
        numColumns: circuitResult.numColumns,
        circuitDepth: firstItem.circuitDepth,
        gateCount: firstItem.gateCount,
        noiseEnabled: firstItem.noiseEnabled,
        shots: firstItem.shots,
      })
    }
  }
}
```

#### 2. `ResultDisplay.jsx` (结果展示组件)
**新增功能：**
- 导入 `Circuit` 组件和 `Descriptions` 组件
- 接收 `circuitData` 属性
- 渲染量子电路图和电路信息

**电路信息展示：**
- 量子比特数（numQubits）
- 电路深度（circuitDepth）
- 门数量（gateCount）
- 测量次数（shots）

**关键代码：**
```jsx
import Circuit from '@/components/Circuit'
import { Descriptions } from 'antd'

{circuitData && circuitData.circuitGates && (
  <div className="quantum-circuit-preview">
    <div className="circuit-info">
      <Descriptions size="small" column={4} bordered>
        {/* 电路参数 */}
      </Descriptions>
    </div>
    <div className="circuit-diagram">
      <Circuit
        circuitGates={circuitData.circuitGates}
        lineNumber={circuitData.numQubits}
        previewMode={true}
      />
    </div>
  </div>
)}
```

#### 3. `ResultDisplay.less` (样式文件)
**新增样式：**
- `.quantum-circuit-preview` - 电路图容器，带渐变紫色背景
- `.circuit-header` - 电路图标题区域
- `.circuit-content.has-circuit` - 有电路数据时的内容样式
- `.circuit-info` - 电路信息展示区域
- `.circuit-diagram` - 电路图绘制区域，支持横向滚动

**设计特点：**
- 渐变背景：`linear-gradient(135deg, #667eea 0%, #764ba2 100%)`
- 悬停效果：阴影加深、轻微上浮
- 自定义滚动条样式
- 紧凑的间距和圆角设计

#### 4. `PricingChart.jsx` (图表组件)
**调整：**
- 柱状图高度从 350px 减小到 280px

#### 5. 国际化文件
**zh-CN.json 新增：**
```json
{
  "quantumCircuit": "量子电路图",
  "circuitPlaceholder": "量子电路图将在此处显示",
  "numQubits": "量子比特数",
  "circuitDepth": "电路深度",
  "gateCount": "门数量",
  "shots": "测量次数"
}
```

**en-US.json 新增：**
```json
{
  "quantumCircuit": "Quantum Circuit",
  "circuitPlaceholder": "Quantum circuit will be displayed here",
  "numQubits": "Number of Qubits",
  "circuitDepth": "Circuit Depth",
  "gateCount": "Gate Count",
  "shots": "Shots"
}
```

## 数据格式

### 后端返回数据格式
```json
[
  {
    "circuitDepth": 2,
    "data": [
      {
        "type": "2",
        "typeDesc": "CMC算法",
        "value": 5.935086015944464
      },
      {
        "type": "3",
        "typeDesc": "QMC算法",
        "value": 5.858758396510762
      },
      {
        "type": "4",
        "typeDesc": "BSM算法",
        "value": 26.540492621622224
      }
    ],
    "desc": "看涨",
    "fallDownFlag": "1",
    "gateCount": 2,
    "noiseEnabled": true,
    "numQubits": 7,
    "qasm": "OPENQASM 2.0;\ninclude \"qelib1.inc\";\n...",
    "shots": 100
  },
  {
    "desc": "看跌",
    // 类似结构
  }
]
```

### circuitData 状态结构
```javascript
{
  circuitGates: Array,      // 电路门数组
  numQubits: Number,        // 量子比特数
  numColumns: Number,       // 列数
  circuitDepth: Number,     // 电路深度
  gateCount: Number,        // 门数量
  noiseEnabled: Boolean,    // 是否启用噪声
  shots: Number            // 测量次数
}
```

## 使用说明

### 运行算法
1. 配置基础参数（股票价格、行权价等）
2. 选择算法（建议包含 QMC 以查看量子电路）
3. 点击"运行量子算法"按钮
4. 等待计算完成

### 查看电路图
- 计算完成后，量子电路图会自动显示在结果区域顶部
- 电路信息卡片显示关键参数
- 可横向滚动查看完整电路图
- 电路图采用预览模式，只读不可编辑

## 注意事项

1. **QASM 解析**
   - 只解析数组中第一个元素的 qasm 字段（通常是看涨期权）
   - 如果 qasm 解析失败，会在控制台输出错误，但不影响其他结果显示

2. **性能考虑**
   - QASM 转换为电路图是异步操作
   - 大型电路可能需要较长加载时间
   - 使用横向滚动避免页面过宽

3. **兼容性**
   - 依赖 quantum-circuit.min.js 库
   - 确保 public 目录下有该文件
   - 支持现代浏览器（Chrome, Firefox, Edge, Safari）

## 未来改进

- [ ] 支持显示看跌期权的电路图
- [ ] 添加电路图下载功能
- [ ] 支持电路图放大/缩小
- [ ] 添加电路门的详细说明
- [ ] 支持电路图的交互式探索

## 参考资料

- [quantum-circuit.js 文档](https://github.com/perak/quantum-circuit)
- DimensionalityReduction 模块的电路图实现
- Circuit 组件使用指南

