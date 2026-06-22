import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const Register = () => {
  const navigate = useNavigate()

  useEffect(() => {
    // 重定向到登录页面，注册功能已集成到登录页面
    navigate('/login', { replace: true })
  }, [navigate])

  return null
}

export default Register
