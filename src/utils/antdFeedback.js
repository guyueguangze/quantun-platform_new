let messageApi = null
let modalApi = null

export const setAntdFeedbackApi = ({ message, modal } = {}) => {
  messageApi = message || null
  modalApi = modal || null
}

export const appMessage = {
  open(config) {
    return messageApi?.open(config)
  },
  success(content, duration, onClose) {
    return messageApi?.success(content, duration, onClose)
  },
  error(content, duration, onClose) {
    return messageApi?.error(content, duration, onClose)
  },
  warning(content, duration, onClose) {
    return messageApi?.warning(content, duration, onClose)
  },
  info(content, duration, onClose) {
    return messageApi?.info(content, duration, onClose)
  },
}

export const appModal = {
  confirm(config) {
    return modalApi?.confirm(config)
  },
}
