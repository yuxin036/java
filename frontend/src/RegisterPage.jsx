import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    account: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const validatePassword = (pw) => {
    if (pw.length < 8) return false
    let categories = 0
    if (/[A-Z]/.test(pw)) categories++
    if (/[a-z]/.test(pw)) categories++
    if (/\d/.test(pw)) categories++
    if (/[^A-Za-z0-9]/.test(pw)) categories++
    return categories >= 2
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('密碼與確認密碼不符')
      return
    }

    if (!validatePassword(formData.password)) {
      setError('密碼最少八碼，且需包含英文大小寫、數字、符號其中兩項')
      return
    }

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          account: formData.account,
          password: formData.password,
          gender: '女', // 預設女生
          height: 170,
          weight: 65,
        }),
      })

      if (res.ok) {
        alert('註冊成功！將跳轉至登入頁面')
        navigate('/login')
      } else {
        const data = await res.json()
        setError(data.detail || '註冊失敗，請重試')
      }
    } catch (err) {
      setError('連線錯誤，請稍後再試')
    }
  }

  return (
    <div className="page-container" style={{ maxWidth: '400px', marginTop: '50px' }}>
      <h1>註冊帳號</h1>
      <div className="panel">
        <form onSubmit={handleRegister} className="vertical-form">
          <label>
            名稱
            <input
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </label>
          <label>
            帳號 (Email)
            <input
              type="email"
              required
              value={formData.account}
              onChange={(e) => setFormData({ ...formData, account: e.target.value })}
            />
          </label>
          <label>
            密碼
            <input
              type="password"
              required
              placeholder="最少八碼，含兩項類別"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </label>
          <label>
            確認密碼
            <input
              type="password"
              required
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            />
          </label>
          {error && <div style={{ color: 'var(--secondary)', marginBottom: '10px' }}>{error}</div>}
          <button type="submit" className="primary-button" style={{ width: '100%' }}>
            註冊
          </button>
        </form>
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          已有帳號？ <Link to="/login" style={{ color: 'var(--primary)' }}>立即登入</Link>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
