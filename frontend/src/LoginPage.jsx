import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

function LoginPage() {
  const [formData, setFormData] = useState({
    account_or_name: '',
    password: '',
  })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        const user = await res.json()
        localStorage.setItem('user', JSON.stringify(user))
        localStorage.setItem('userId', user.id)
        window.dispatchEvent(new Event('authChange')) // 通知 App 組件更新
        navigate('/')
      } else {
        const data = await res.json()
        setError(data.detail || '帳號或密碼錯誤')
      }
    } catch (err) {
      setError('連線錯誤，請稍後再試')
    }
  }

  return (
    <div className="page-container" style={{ maxWidth: '400px', marginTop: '100px' }}>
      <h1>登入</h1>
      <div className="panel">
        <form onSubmit={handleLogin} className="vertical-form">
          <label>
            名稱或帳號
            <input
              required
              value={formData.account_or_name}
              onChange={(e) => setFormData({ ...formData, account_or_name: e.target.value })}
            />
          </label>
          <label>
            密碼
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </label>
          {error && <div style={{ color: 'var(--secondary)', marginBottom: '10px' }}>{error}</div>}
          <button type="submit" className="primary-button" style={{ width: '100%' }}>
            登入
          </button>
        </form>
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          還沒有帳號？ <Link to="/register" style={{ color: 'var(--primary)' }}>立即註冊</Link>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
