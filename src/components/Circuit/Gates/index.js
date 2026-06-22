// 单比特门组件统一导出
// 颜色方案：
// - H门: 红色 (rgb(250, 77, 86)) - Hadamard门
// - X门: 蓝色 (rgb(0, 45, 160)) - Pauli-X门
// - Y门: 橙色 (rgb(255, 140, 0)) - Pauli-Y门
// - Z门: 紫色 (rgb(138, 43, 226)) - Pauli-Z门
// - S门: 绿色 (rgb(34, 139, 34)) - S门
// - S†门: 深绿色 (rgb(0, 128, 0)) - S共轭门
// - T门: 橙红色 (rgb(255, 69, 0)) - T门
// - T†门: 深红色 (rgb(220, 20, 60)) - T共轭门
// - I门: 灰色 (rgb(128, 128, 128)) - 单位门
// - RX门: 浅蓝色 (rgb(0, 191, 255)) - X旋转门
// - RY门: 蓝色 (rgb(30, 144, 255)) - Y旋转门
// - RZ门: 钢蓝色 (rgb(70, 130, 180)) - Z旋转门
// - P门: 深紫色 (rgb(148, 0, 211)) - 相位门
// - C门: 蓝色 (rgb(0, 45, 156)) - 控制门
// - Reset门: 番茄红 (rgb(255, 99, 71)) - 重置门
// - Barrier门: 灰色 (rgb(150, 150, 150)) - 屏障门
// - CRX门: 矢车菊蓝 (rgb(100, 149, 237)) - 控制RX旋转门
// - CRY门: 皇家蓝 (rgb(65, 105, 225)) - 控制RY旋转门
// - CRZ门: 钢蓝色 (rgb(70, 130, 180)) - 控制RZ旋转门
// - U1门: 深青色 (rgb(0, 128, 128)) - U1通用门
// - U2门: 深青色 (rgb(0, 128, 128)) - U2通用门
// - U3门: 深青色 (rgb(0, 128, 128)) - U3通用门

import HGate from './HGate'
import XGate from './XGate'
import YGate from './YGate'
import ZGate from './ZGate'
import SGate from './SGate'
import SDaggerGate from './SDaggerGate'
import TGate from './TGate'
import TDaggerGate from './TDaggerGate'
import IGate from './IGate'
import RXGate from './RXGate'
import RYGate from './RYGate'
import RZGate from './RZGate'
import PhaseGate from './PhaseGate'
import CGate from './CGate'
import MeasurGate from './MeasurGate'
import SwapGate from './SwapGate'
import ResetGate from './ResetGate'
import BarrierGate from './BarrierGate'
import CRXGate from './CRXGate'
import CRYGate from './CRYGate'
import CRZGate from './CRZGate'
import U1Gate from './U1Gate'
import U2Gate from './U2Gate'
import U3Gate from './U3Gate'

// 门组件映射表
export const gateComponents = {
  H: HGate,
  X: XGate,
  Y: YGate,
  Z: ZGate,
  S: SGate,
  'S†': SDaggerGate,
  T: TGate,
  'T†': TDaggerGate,
  I: IGate,
  RX: RXGate,
  RY: RYGate,
  RZ: RZGate,
  P: PhaseGate,
  C: CGate,
  Reset: ResetGate,
  Barrier: BarrierGate,
  CRX: CRXGate,
  CRY: CRYGate,
  CRZ: CRZGate,
  U1: U1Gate,
  U2: U2Gate,
  U3: U3Gate,
}

// 门组件列表
export const gateList = [
  { name: 'H', label: 'Hadamard门', component: HGate },
  { name: 'X', label: 'Pauli-X门', component: XGate },
  { name: 'Y', label: 'Pauli-Y门', component: YGate },
  { name: 'Z', label: 'Pauli-Z门', component: ZGate },
  { name: 'S', label: 'S门', component: SGate },
  { name: 'S†', label: 'S†门', component: SDaggerGate },
  { name: 'T', label: 'T门', component: TGate },
  { name: 'T†', label: 'T†门', component: TDaggerGate },
  { name: 'I', label: '单位门', component: IGate },
  { name: 'RX', label: 'RX旋转门', component: RXGate },
  { name: 'RY', label: 'RY旋转门', component: RYGate },
  { name: 'RZ', label: 'RZ旋转门', component: RZGate },
  { name: 'P', label: '相位门', component: PhaseGate },
  { name: 'C', label: '控制门', component: CGate },
  { name: 'Reset', label: '重置门', component: ResetGate },
  { name: 'Barrier', label: '屏障门', component: BarrierGate },
  { name: 'CRX', label: '控制RX旋转门', component: CRXGate },
  { name: 'CRY', label: '控制RY旋转门', component: CRYGate },
  { name: 'CRZ', label: '控制RZ旋转门', component: CRZGate },
  { name: 'U1', label: 'U1通用门', component: U1Gate },
  { name: 'U2', label: 'U2通用门', component: U2Gate },
  { name: 'U3', label: 'U3通用门', component: U3Gate },
]

// 常量导出
export const gateSize = 32

// 默认导出所有组件
export {
  HGate,
  XGate,
  YGate,
  ZGate,
  SGate,
  SDaggerGate,
  TGate,
  TDaggerGate,
  IGate,
  RXGate,
  RYGate,
  RZGate,
  PhaseGate,
  CGate,
  MeasurGate,
  SwapGate,
  ResetGate,
  BarrierGate,
  CRXGate,
  CRYGate,
  CRZGate,
  U1Gate,
  U2Gate,
  U3Gate,
}
