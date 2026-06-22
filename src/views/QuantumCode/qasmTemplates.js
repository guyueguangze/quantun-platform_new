const portfolio20Qasm = `OPENQASM 2.0;
include "qelib1.inc";
qreg q[20];
creg c[20];
h q[0];
h q[1];
h q[2];
h q[3];
h q[4];
h q[5];
h q[6];
h q[7];
h q[8];
h q[9];
rz(0.18) q[0];
rz(0.11) q[1];
rz(0.07) q[2];
rz(-0.05) q[3];
rz(0.13) q[4];
rz(-0.09) q[5];
rz(0.16) q[6];
rz(0.04) q[7];
rz(-0.12) q[8];
rz(0.08) q[9];
cx q[0],q[10];
cx q[1],q[11];
cx q[2],q[12];
cx q[3],q[13];
cx q[4],q[14];
cx q[5],q[15];
cx q[6],q[16];
cx q[7],q[17];
cx q[8],q[18];
cx q[9],q[19];
measure q -> c;`

const riskFactor20Qasm = `OPENQASM 2.0;
include "qelib1.inc";
qreg q[20];
creg c[20];
h q[0];
h q[1];
h q[2];
h q[3];
h q[4];
h q[5];
h q[6];
h q[7];
h q[8];
h q[9];
h q[10];
h q[11];
h q[12];
h q[13];
h q[14];
h q[15];
h q[16];
h q[17];
h q[18];
h q[19];
cx q[0],q[1];
cx q[2],q[3];
cx q[4],q[5];
cx q[6],q[7];
cx q[8],q[9];
cx q[10],q[11];
cx q[12],q[13];
cx q[14],q[15];
cx q[16],q[17];
cx q[18],q[19];
rz(0.21) q[1];
rz(-0.13) q[3];
rz(0.09) q[5];
rz(0.17) q[7];
rz(-0.06) q[9];
rz(0.12) q[11];
rz(-0.08) q[13];
rz(0.15) q[15];
rz(0.05) q[17];
rz(-0.1) q[19];
measure q -> c;`

const indexTracking12Qasm = `OPENQASM 2.0;
include "qelib1.inc";
qreg q[12];
creg c[12];
h q[0];
h q[1];
h q[2];
h q[3];
h q[4];
h q[5];
cx q[0],q[6];
cx q[1],q[7];
cx q[2],q[8];
cx q[3],q[9];
cx q[4],q[10];
cx q[5],q[11];
rz(0.2) q[6];
rz(0.14) q[7];
rz(-0.09) q[8];
rz(0.06) q[9];
rz(-0.11) q[10];
rz(0.18) q[11];
measure q -> c;`

const optionPricing8Qasm = `OPENQASM 2.0;
include "qelib1.inc";
qreg q[8];
creg c[8];
h q[0];
h q[1];
h q[2];
h q[3];
ry(0.42) q[4];
ry(0.31) q[5];
cx q[0],q[4];
cx q[1],q[5];
cx q[2],q[6];
cx q[3],q[7];
rz(0.16) q[4];
rz(-0.08) q[5];
rz(0.12) q[6];
rz(0.05) q[7];
measure q -> c;`

export const QASM_TEMPLATES = [
  {
    key: 'portfolio-20',
    name: '20bit 投资组合选择',
    qubits: 20,
    shots: 128,
    description: '使用20个量子比特表达候选资产选择与约束标记，适合第24项轻量仿真截图。',
    qasm: portfolio20Qasm,
  },
  {
    key: 'risk-factor-20',
    name: '20bit 风险因子筛选',
    qubits: 20,
    shots: 128,
    description: '使用20个量子比特表达风险因子状态，采用浅层纠缠和相位权重。',
    qasm: riskFactor20Qasm,
  },
  {
    key: 'index-tracking-12',
    name: '12bit 指数追踪',
    qubits: 12,
    shots: 256,
    description: '用于指数追踪候选资产组合的中等规模演示模板。',
    qasm: indexTracking12Qasm,
  },
  {
    key: 'option-pricing-8',
    name: '8bit 期权定价演示',
    qubits: 8,
    shots: 512,
    description: '用于期权定价量子振幅编码流程的轻量演示模板。',
    qasm: optionPricing8Qasm,
  },
]

export const getTemplateByKey = (key) =>
  QASM_TEMPLATES.find((template) => template.key === key) || QASM_TEMPLATES[0]
