import React, { useState, useEffect, useRef } from 'react'
import { Button, message } from 'antd'
import Editor from '@monaco-editor/react'
import { loader } from '@monaco-editor/react'
import * as monaco from 'monaco-editor'

import './CodeEditor.less'
loader.config({ monaco })

// 标记是否已注册 QASM 语言
let isQASMLanguageRegistered = false

export default function CodeEditor({
  qasm,
  updateCircuitState,
  quantumCircuit,
  onChange,
  onImportQasm,
  autoImport = true,
  importButtonText = '导入电路',
  disableImportWhenPristine = true,
  importDisabled = false,
}) {
  const [messageApi, messageContextHolder] = message.useMessage()
  const [code, setCode] = useState(qasm || '')
  const [hasChanges, setHasChanges] = useState(false)
  const editorRef = useRef(null)
  const monacoRef = useRef(null)
  const updateTimeoutRef = useRef(null)

  useEffect(() => {
    const nextQasm = qasm || ''
    if (nextQasm !== code) {
      setCode(nextQasm)
      setHasChanges(false)
    }
  }, [qasm])

  // 清理定时器
  useEffect(() => {
    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current)
      }
    }
  }, [])

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor
    monacoRef.current = monaco

    // 设置 QASM 语言支持（只注册一次）
    if (!isQASMLanguageRegistered) {
      setupQASMLanguage(monaco)
      isQASMLanguageRegistered = true
    }
  }

  const handleEditorChange = (value) => {
    const nextValue = value || ''
    setCode(nextValue)
    setHasChanges(nextValue !== (qasm || ''))
    onChange?.(nextValue)

    if (!autoImport || !quantumCircuit || !updateCircuitState) {
      return
    }

    // 清除之前的定时器
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current)
    }

    // 设置防抖，20ms后执行
    updateTimeoutRef.current = setTimeout(() => {
      // console.log(value, 88888)
      quantumCircuit.importQASM(nextValue, (errors) => {
        if (errors && errors.length > 0) {
          console.error('QASM导入错误:', errors)
          messageApi.open({
            type: 'error',
            content: 'QASM代码导入失败，请检查代码格式',
          })
        } else {
          updateCircuitState(quantumCircuit)
        }
      })
    }, 20)
  }

  const handleImport = () => {
    try {
      if (!code.trim()) {
        messageApi.open({
          type: 'warning',
          content: '请输入QASM代码',
        })
        return
      }

      onImportQasm?.(code)
      setHasChanges(false)
      messageApi.open({
        type: 'success',
        content: 'QASM代码导入成功',
      })
    } catch (error) {
      messageApi.open({
        type: 'error',
        content: '导入失败: ' + error.message,
      })
    }
  }

  const handleReset = () => {
    setCode(qasm || '')
    setHasChanges(false)
    if (editorRef.current) {
      editorRef.current.setValue(qasm || '')
    }
    messageApi.open({
      type: 'info',
      content: '已恢复到上次保存的代码',
    })
  }

  const handleCopy = () => {
    if (editorRef.current) {
      const selectedText = editorRef.current
        .getModel()
        .getValueInRange(editorRef.current.getSelection())
      const textToCopy = selectedText || code
      navigator.clipboard.writeText(textToCopy)
      messageApi.open({
        type: 'success',
        content: selectedText ? '选中代码已复制' : '代码已复制到剪贴板',
      })
    } else {
      navigator.clipboard.writeText(code)
      messageApi.open({
        type: 'success',
        content: '代码已复制到剪贴板',
      })
    }
  }

  const getLineCount = () => {
    return code.split('\n').length
  }

  return (
    <div className="code-editor">
      {messageContextHolder}
      <div className="editor-toolbar">
        <Button
          type="primary"
          size="small"
          onClick={handleImport}
          disabled={importDisabled || (disableImportWhenPristine && !hasChanges)}
        >
          {importButtonText}
        </Button>
        <Button size="small" onClick={handleReset} disabled={!hasChanges}>
          重置
        </Button>
        <Button size="small" onClick={handleCopy}>
          复制代码
        </Button>
      </div>

      <div className="editor-container">
        <Editor
          height="100%"
          language="qasm"
          theme="vs"
          value={code}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          options={{
            fontSize: 13,
            lineNumbers: 'on',
            minimap: { enabled: true },
            wordWrap: 'on',
            automaticLayout: true,
            scrollBeyondLastLine: false,
            roundedSelection: false,
            cursorStyle: 'line',
            folding: true,
            showFoldingControls: 'always',
            lineHeight: 20,
            padding: { top: 10, bottom: 10 },
            scrollbar: {
              vertical: 'visible',
              horizontal: 'visible',
              verticalScrollbarSize: 12,
              horizontalScrollbarSize: 12,
            },
            renderLineHighlight: 'all',
            selectOnLineNumbers: true,
            glyphMargin: true,
            foldingStrategy: 'indentation',
            renderWhitespace: 'selection',
            renderIndentGuides: true,
            tabSize: 4,
            insertSpaces: true,
            detectIndentation: true,
            suggestOnTriggerCharacters: true,
            acceptSuggestionOnEnter: 'on',
            snippetSuggestions: 'top',
            parameterHints: { enabled: true },
            hover: { enabled: true },
            contextmenu: true,
            mouseWheelZoom: true,
            bracketPairColorization: { enabled: true },
            guides: {
              bracketPairs: true,
              indentation: true,
            },
          }}
        />
      </div>

      <div className="editor-footer">
        <span className="line-count">
          {getLineCount()} 行 | {code.length} 字符
        </span>
        {hasChanges && <span className="unsaved-indicator">● 未保存</span>}
      </div>
    </div>
  )
}

// 设置 QASM 语言支持
function setupQASMLanguage(monaco) {
  // 检查是否已注册
  const languages = monaco.languages.getLanguages()
  if (languages.some((lang) => lang.id === 'qasm')) {
    return
  }

  // 注册 QASM 语言
  monaco.languages.register({ id: 'qasm' })

  // 定义 QASM 语法高亮规则
  monaco.languages.setMonarchTokensProvider('qasm', {
    keywords: [
      'OPENQASM',
      'include',
      'qreg',
      'creg',
      'gate',
      'measure',
      'reset',
      'barrier',
      'if',
      'else',
      'pi',
      'sin',
      'cos',
      'tan',
      'exp',
      'ln',
      'sqrt',
      'acos',
      'asin',
      'atan',
      'atan2',
      'abs',
      'floor',
      'ceil',
      'round',
      'max',
      'min',
      'pow',
      'log',
      'log10',
      'log2',
      'cbrt',
      'sinh',
      'cosh',
      'tanh',
      'asinh',
      'acosh',
      'atanh',
    ],
    gates: [
      'h',
      'x',
      'y',
      'z',
      's',
      'sdg',
      't',
      'tdg',
      'u1',
      'u2',
      'u3',
      'cx',
      'cy',
      'cz',
      'ch',
      'crz',
      'cu1',
      'cu3',
      'swap',
      'ccx',
      'cswap',
      'crx',
      'cry',
    ],
    operators: [
      '+',
      '-',
      '*',
      '/',
      '=',
      '==',
      '!=',
      '<',
      '<=',
      '>',
      '>=',
      '&&',
      '||',
      '!',
      '&',
      '|',
      '^',
      '~',
      '<<',
      '>>',
      '+=',
      '-=',
      '*=',
      '/=',
      '%=',
      '&=',
      '|=',
      '^=',
      '<<=',
      '>>=',
    ],
    symbols: /[=><!~?:&|+\-*\/\^%]+/,
    escapes:
      /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/,
    tokenizer: {
      root: [
        [
          /[a-zA-Z_]\w*/,
          {
            cases: {
              '@keywords': 'keyword',
              '@gates': 'function',
              '@default': 'identifier',
            },
          },
        ],
        { include: '@whitespace' },
        [/\d*\.\d+([eE][-+]?\d+)?/, 'number.float'],
        [/0[xX][0-9a-fA-F]+/, 'number.hex'],
        [/\d+/, 'number'],
        [/"([^"\\]|\\.)*$/, 'string.invalid'],
        [/"/, { token: 'string.quote', bracket: '@open', next: '@string' }],
        [/'[^\\']'/, 'string'],
        [/(')(@escapes)(')/, ['string', 'string.escape', 'string']],
        [/'/, 'string.invalid'],
        [/\/\*/, 'comment', '@comment'],
        [/\/\/.*$/, 'comment'],
        [
          /@symbols/,
          {
            cases: {
              '@operators': 'operator',
              '@default': '',
            },
          },
        ],
        [/[{}()\[\]]/, '@brackets'],
        [/[<>](?!@symbols)/, '@brackets'],
        [/[;,]/, 'delimiter'],
      ],
      string: [
        [/[^\\"]+/, 'string'],
        [/@escapes/, 'string.escape'],
        [/\\./, 'string.escape.invalid'],
        [/"/, { token: 'string.quote', bracket: '@close', next: '@pop' }],
      ],
      comment: [
        [/[^\/*]+/, 'comment'],
        [/\*\//, 'comment', '@pop'],
        [/[\/*]/, 'comment'],
      ],
      whitespace: [[/[ \t\r\n]+/, 'white']],
    },
  })

  // 定义 QASM 语言配置
  monaco.languages.setLanguageConfiguration('qasm', {
    comments: {
      lineComment: '//',
      blockComment: ['/*', '*/'],
    },
    brackets: [
      ['{', '}'],
      ['[', ']'],
      ['(', ')'],
    ],
    autoClosingPairs: [
      { open: '{', close: '}' },
      { open: '[', close: ']' },
      { open: '(', close: ')' },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    surroundingPairs: [
      { open: '{', close: '}' },
      { open: '[', close: ']' },
      { open: '(', close: ')' },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
    ],
    folding: {
      markers: {
        start: new RegExp('^\\s*//\\s*#?region\\b'),
        end: new RegExp('^\\s*//\\s*#?endregion\\b'),
      },
    },
  })

  // 注册 QASM 代码提示
  monaco.languages.registerCompletionItemProvider('qasm', {
    provideCompletionItems: (model, position) => {
      const suggestions = [
        {
          label: 'OPENQASM',
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: 'OPENQASM 2.0;',
          documentation: '声明QASM版本',
        },
        {
          label: 'include',
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: 'include "qelib1.inc";',
          documentation: '包含标准库',
        },
        {
          label: 'qreg',
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: 'qreg ${1:name}[${2:size}];',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: '声明量子寄存器',
        },
        {
          label: 'creg',
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: 'creg ${1:name}[${2:size}];',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: '声明经典寄存器',
        },
        {
          label: 'gate',
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText:
            'gate ${1:name}(${2:params}) ${3:qubits} {\n\t${4:// gate body}\n}',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: '定义自定义门',
        },
        {
          label: 'measure',
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: 'measure ${1:qreg}[${2:index}] -> ${3:creg}[${4:index}];',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: '测量量子比特',
        },
        {
          label: 'reset',
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: 'reset ${1:qreg}[${2:index}];',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: '重置量子比特',
        },
        {
          label: 'barrier',
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: 'barrier ${1:qreg};',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: '添加屏障',
        },
        {
          label: 'h',
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: 'h ${1:qreg}[${2:index}];',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Hadamard门',
        },
        {
          label: 'x',
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: 'x ${1:qreg}[${2:index}];',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Pauli-X门',
        },
        {
          label: 'y',
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: 'y ${1:qreg}[${2:index}];',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Pauli-Y门',
        },
        {
          label: 'z',
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: 'z ${1:qreg}[${2:index}];',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Pauli-Z门',
        },
        {
          label: 'cx',
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: 'cx ${1:qreg}[${2:control}], ${3:qreg}[${4:target}];',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'CNOT门',
        },
        {
          label: 'u3',
          kind: monaco.languages.CompletionItemKind.Function,
          insertText:
            'u3(${1:theta}, ${2:phi}, ${3:lambda}) ${4:qreg}[${5:index}];',
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'U3门',
        },
        {
          label: 'pi',
          kind: monaco.languages.CompletionItemKind.Constant,
          insertText: 'pi',
          documentation: '圆周率π',
        },
      ]
      return { suggestions }
    },
  })

  // 注册 QASM 悬停提示
  monaco.languages.registerHoverProvider('qasm', {
    provideHover: (model, position) => {
      const word = model.getWordAtPosition(position)
      if (!word) return

      const hoverInfo = {
        OPENQASM: '声明QASM版本，通常为OPENQASM 2.0;',
        include: '包含标准库文件，如qelib1.inc',
        qreg: '声明量子寄存器，用于存储量子比特',
        creg: '声明经典寄存器，用于存储经典比特',
        gate: '定义自定义量子门',
        measure: '测量量子比特，将结果存储到经典寄存器',
        reset: '将量子比特重置为|0⟩状态',
        barrier: '添加屏障，确保前面的操作完成后再执行后续操作',
        h: 'Hadamard门，创建叠加态',
        x: 'Pauli-X门，NOT门',
        y: 'Pauli-Y门',
        z: 'Pauli-Z门',
        s: 'S门，π/2相位门',
        t: 'T门，π/4相位门',
        u1: '单参数旋转门',
        u2: '双参数旋转门',
        u3: '三参数旋转门',
        cx: 'CNOT门，受控NOT门',
        cy: '受控Y门',
        cz: '受控Z门',
        swap: '交换两个量子比特的状态',
        ccx: 'Toffoli门，双控制NOT门',
        pi: '圆周率π，约3.14159',
        sin: '正弦函数',
        cos: '余弦函数',
        tan: '正切函数',
        exp: '指数函数',
        ln: '自然对数',
        sqrt: '平方根函数',
      }

      const info = hoverInfo[word.word]
      if (info) {
        return {
          contents: [{ value: `**${word.word}**\n\n${info}` }],
        }
      }
    },
  })
}
