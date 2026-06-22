/**
 * 量子电路工具函数
 * 用于加载和处理 quantum-circuit.min.js 库
 */

let isLoaded = false
let loadPromise = null

/**
 * 量子电路库统一加载方法
 * @param {string} action - 操作类型: 'load' | 'check' | 'get' | 'reset'
 * @returns {Promise|boolean|Object} 根据操作类型返回不同结果
 */
export const quantumCircuit = (action = 'load') => {
  switch (action) {
    case 'load':
      return loadQuantumCircuit()
    case 'check':
      return isQuantumCircuitLoaded()
    case 'get':
      return getQuantumCircuit()
    case 'reset':
      return resetQuantumCircuit()
    default:
      throw new Error(`未知操作类型: ${action}`)
  }
}

/**
 * 动态加载量子电路库
 */
function loadQuantumCircuit() {
  // 如果已经加载过，直接返回
  if (isLoaded && window.QuantumCircuit) {
    return Promise.resolve(window.QuantumCircuit)
  }

  // 如果正在加载中，返回现有的Promise
  if (loadPromise) {
    return loadPromise
  }

  // 创建新的加载Promise
  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')

    // 尝试多个可能的路径
    const possiblePaths = [
      '/quantumFinance/quantum-circuit.min.js', // 绝对路径（开发环境）
      './quantumFinance/quantum-circuit.min.js', // 相对路径（生产环境）
      '/quantumFinance/assets/quantum-circuit.min.js', // 构建后的绝对路径
      './quantumFinance/assets/quantum-circuit.min.js', // 构建后的assets目录
    ]

    let currentPathIndex = 0

    const tryLoadScript = () => {
      if (currentPathIndex >= possiblePaths.length) {
        reject(new Error('所有路径都尝试失败，无法加载量子电路库'))
        return
      }

      const currentPath = possiblePaths[currentPathIndex]
      script.src = currentPath
      console.log(`尝试加载量子电路库: ${currentPath}`)
    }

    script.async = true

    script.onload = () => {
      // 添加延迟检查，确保库完全加载
      setTimeout(() => {
        if (window.QuantumCircuit) {
          isLoaded = true
          console.log('量子电路库加载成功')
          resolve(window.QuantumCircuit)
        } else {
          console.error('量子电路库加载失败：库对象未找到')
          reject(new Error('量子电路库加载失败：库对象未找到'))
        }
      }, 100)
    }

    script.onerror = () => {
      console.error(`加载失败: ${script.src}`)

      // 尝试下一个路径
      currentPathIndex++
      if (currentPathIndex < possiblePaths.length) {
        console.log(`尝试下一个路径: ${possiblePaths[currentPathIndex]}`)
        document.head.removeChild(script)
        tryLoadScript()
        document.head.appendChild(script)
      } else {
        reject(new Error('所有路径都尝试失败，无法加载量子电路库'))
      }
    }

    // 开始尝试第一个路径
    tryLoadScript()
    document.head.appendChild(script)
  })

  return loadPromise
}

/**
 * 检查量子电路库是否已加载
 */
function isQuantumCircuitLoaded() {
  return isLoaded && !!window.QuantumCircuit
}

/**
 * 获取量子电路库实例
 */
function getQuantumCircuit() {
  if (!isQuantumCircuitLoaded()) {
    throw new Error('量子电路库未加载，请先调用 quantumCircuit("load")')
  }
  return window.QuantumCircuit
}

/**
 * 重置加载状态
 */
function resetQuantumCircuit() {
  isLoaded = false
  loadPromise = null
  return true
}

/**
 * 直接在原始电路上添加处理过的gates
 * @param {Object} circuit - QuantumCircuit实例
 * @returns {Object} 添加了newGates函数的电路实例
 */
export function addProcessedGates(circuit) {
  if (!circuit || !circuit.gates) {
    throw new Error('无效的电路对象或电路没有gates属性')
  }

  // 将newGates设置为一个函数，调用时才处理
  circuit.newGates = function () {
    const layer2inst = []
    const gates = circuit.gates
    const numq = gates.length
    const numl = gates[0].length

    // 初始化层数组
    for (let i = 0; i < numl; i++) {
      layer2inst.push([])
    }

    // 处理每个量子比特
    for (let i = 0; i < numq; i++) {
      const wire = gates[i]
      for (let la = 0; la < wire.length; la++) {
        if (wire[la] == null) continue

        const id = wire[la]['id']
        let flag = false
        let k = 0

        // 检查是否已存在相同ID的门
        for (k = 0; k < layer2inst[la].length; k++) {
          if (id == layer2inst[la][k]['id']) {
            flag = true
            break
          }
        }

        if (flag == true) {
          // 只允许2量子比特门
          if (wire[la]['connector'] == 1) {
            layer2inst[la][k]['qubits'].push(i)
          } else {
            layer2inst[la][k]['qubits'].unshift(i)
          }
        } else {
          const gate = {}
          gate['id'] = wire[la]['id']
          gate['name'] = wire[la]['name']
          gate['qubits'] = [i]

          if ('params' in wire[la]['options']) {
            gate['params'] = wire[la]['options']['params']
          } else {
            gate['params'] = {}
          }

          layer2inst[la].push(gate)
        }
      }
    }

    return layer2inst
  }

  return circuit
}

/**
 * 将QASM代码转换为电路数组
 * @param {string} qasmCode - QASM代码字符串
 * @returns {Promise<Object>} 返回包含电路数据的对象
 */
export async function convertQasmToCircuitData(qasmCode) {
  if (!qasmCode || qasmCode.trim() === '') {
    throw new Error('QASM代码为空')
  }

  try {
    // 确保量子电路库已加载
    if (!quantumCircuit('check')) {
      await quantumCircuit('load')
    }

    // 获取QuantumCircuit类
    const QuantumCircuit = quantumCircuit('get')

    // 创建临时电路实例用于转换
    const tempCircuit = new QuantumCircuit()

    // 返回Promise以处理异步导入
    return new Promise((resolve, reject) => {
      // 导入QASM代码
      tempCircuit.importQASM(qasmCode, (errors) => {
        if (errors && errors.length > 0) {
          console.error('QASM导入错误:', errors)
          reject(new Error('QASM代码解析失败: ' + errors.join(', ')))
          return
        }
        console.log(tempCircuit, 'tempCircuit')

        try {
          // 添加处理过的gates方法
          const processedCircuit = addProcessedGates(tempCircuit)

          // 获取处理后的门数据
          const circuitGates = processedCircuit.newGates()
          console.log(circuitGates, 'circuitGates')

          // 返回完整的电路数据
          resolve({
            success: true,
            circuitGates: circuitGates,
            numQubits: tempCircuit.numQubits || 0,
            numColumns: circuitGates.length,
            circuit: processedCircuit,
            message: 'QASM转换为电路数据成功',
          })
        } catch (processError) {
          console.error('处理电路数据时出错:', processError)
          reject(new Error('处理电路数据时发生错误: ' + processError.message))
        }
      })
    })
  } catch (error) {
    console.error('QASM转换错误:', error)
    throw new Error('QASM转换失败: ' + error.message)
  }
}

/**
 * 导出电路为QASM代码
 * @param {Object} circuit - QuantumCircuit实例
 * @returns {string} QASM代码
 */
export function exportCircuitToQasm(circuit) {
  if (!circuit) {
    throw new Error('电路对象无效')
  }

  if (typeof circuit.exportQASM === 'function') {
    return circuit.exportQASM()
  } else if (typeof circuit.exportToQASM === 'function') {
    return circuit.exportToQASM()
  } else {
    throw new Error('电路对象不支持导出QASM')
  }
}

/**
 * 创建量子电路实例
 * @param {number} numQubits - 量子比特数
 * @returns {Promise<Object>} QuantumCircuit实例
 */
export async function createQuantumCircuit(numQubits = 4) {
  try {
    // 确保量子电路库已加载
    if (!quantumCircuit('check')) {
      await quantumCircuit('load')
    }

    // 获取QuantumCircuit类
    const QuantumCircuit = quantumCircuit('get')

    // 创建新电路实例
    const circuit = new QuantumCircuit(numQubits)

    // 添加处理方法
    addProcessedGates(circuit)

    return circuit
  } catch (error) {
    console.error('创建量子电路失败:', error)
    throw error
  }
}
