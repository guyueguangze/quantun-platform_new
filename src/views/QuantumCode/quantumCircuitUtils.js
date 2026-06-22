// 量子电路库动态加载工具
// 使用public/quantum-circuit.min.js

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
export function loadQuantumCircuit() {
  // 如果已经加载过，直接返回
  if (isLoaded && window.QuantumCircuit) {
    return Promise.resolve(window.QuantumCircuit)
  }

  // 检查是否已经存在于 window 对象中
  if (window.QuantumCircuit) {
    isLoaded = true
    return Promise.resolve(window.QuantumCircuit)
  }

  // 如果正在加载中，返回现有的Promise
  if (loadPromise) {
    return loadPromise
  }

  // 创建新的加载Promise
  loadPromise = new Promise((resolve, reject) => {
    // 临时禁用 AMD define/require，确保 UMD 挂载到 window
    const hadDefine =
      typeof window !== 'undefined' && typeof window.define === 'function'
    const hadRequire =
      typeof window !== 'undefined' && typeof window.require === 'function'
    const originalDefine = hadDefine ? window.define : null
    const originalRequire = hadRequire ? window.require : null

    window.define = undefined
    window.require = undefined

    const script = document.createElement('script')
    script.src = '/quantumFinance/quantum-circuit.min.js'
    script.async = true

    script.onload = () => {
      // 恢复 AMD define/require
      if (hadDefine) window.define = originalDefine
      if (hadRequire) window.require = originalRequire
      // 使用轮询方式检查库是否加载，最多尝试 20 次（2秒）
      let attempts = 0
      const maxAttempts = 20
      const checkInterval = 100

      const checkLibrary = () => {
        attempts++

        if (window.QuantumCircuit) {
          isLoaded = true
          resolve(window.QuantumCircuit)
        } else if (attempts >= maxAttempts) {
          // 尝试使用 fetch + eval 的方式强制以全局模式执行（规避 AMD）
          ;(async () => {
            try {
              const resp = await fetch('/quantum-circuit.min.js', {
                cache: 'no-cache',
              })
              const code = await resp.text()
              const run = new Function(
                'win',
                'src',
                '/* 以无 AMD 环境执行代码，强制 UMD 走 window 分支 */\n' +
                  '(function (window) {\n' +
                  '  var define = undefined;\n' +
                  '  var require = undefined;\n' +
                  '  eval(src);\n' +
                  '})(win);'
              )
              run(window, code)
              if (window.QuantumCircuit) {
                isLoaded = true
                resolve(window.QuantumCircuit)
                return
              }
              throw new Error('回退执行后仍未找到 QuantumCircuit')
            } catch (e) {
              reject(new Error('量子电路库加载超时：库对象未找到'))
            }
          })()
        } else {
          setTimeout(checkLibrary, checkInterval)
        }
      }

      // 开始第一次检查
      setTimeout(checkLibrary, checkInterval)
    }

    script.onerror = (error) => {
      // 发生错误时恢复 AMD define/require
      if (hadDefine) window.define = originalDefine
      if (hadRequire) window.require = originalRequire

      reject(new Error('无法加载量子电路库文件'))
    }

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
