import { useEffect, useState } from 'react'

function ProfilePage() {
  const [profile, setProfile] = useState({
    name: '',
    account: '',
    password: '',
    gender: '',
    height: 170,
    weight: 65,
  })
  const [isEditing, setIsEditing] = useState(false)
  const [avatar, setAvatar] = useState('')
  const [status, setStatus] = useState('')

  const fetchProfile = async () => {
    const userId = localStorage.getItem('userId')
    const res = await fetch('/api/profile', {
      headers: { 'X-User-ID': userId }
    })
    if (res.ok) {
      const data = await res.json()
      setProfile(data)
      // 如果還沒設定自定義頭像，根據性別給予預設圖片
      if (!avatar || avatar.startsWith('/assets/')) {
        setAvatar(data.gender === '男' ? '/assets/boy.png' : '/assets/girl.png')
      }
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  // 當性別按鈕被點擊時，同步更新預設頭像
  const handleGenderChange = (newGender) => {
    if (!isEditing) return
    setProfile({ ...profile, gender: newGender })
    // 如果目前是預設圖片，則隨性別切換
    if (avatar.startsWith('/assets/')) {
      setAvatar(newGender === '男' ? '/assets/boy.png' : '/assets/girl.png')
    }
  }

  const handleAvatarChange = (e) => {
    if (!isEditing) return
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setAvatar(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const saveProfile = async () => {
    if (!isEditing) {
      setIsEditing(true)
      setStatus('')
      return
    }

    const userId = localStorage.getItem('userId')
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'X-User-ID': userId
      },
      body: JSON.stringify(profile),
    })
    if (res.ok) {
      setStatus('個人資料已更新')
      setIsEditing(false)
      // 更新成功後同步本地存儲的使用者資訊 (選用)
      const updatedUser = await res.json()
      localStorage.setItem('user', JSON.stringify(updatedUser))
      fetchProfile()
    } else {
      setStatus('更新失敗，請重試')
    }
  }

  return (
    <div className="page-container">
      <h1>個人頁面</h1>
      
      <div className="panel">
        <div className="avatar-card">
          <div className="avatar-upload-wrapper" onClick={() => isEditing && document.getElementById('avatar-input').click()}>
            {avatar ? (
              <img src={avatar} alt="Avatar" className="avatar-image" onError={(e) => {
                e.target.onerror = null;
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }} />
            ) : null}
            <div className="avatar-icon" style={{ display: avatar ? 'none' : 'flex' }}>👤</div>
            {isEditing && <div className="avatar-overlay">更換頭貼</div>}
            <input
              id="avatar-input"
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleAvatarChange}
            />
          </div>
          <div>
            <h2 style={{ borderBottom: 'none', marginBottom: 0 }}>{profile.name || '未設定名稱'}</h2>
            <div style={{ fontSize: '1.2rem', color: '#B8860B', fontWeight: 'bold', marginTop: '5px' }}>
              💰 持有金幣: {profile.coins ?? 0}
            </div>
          </div>
        </div>
      </div>

      <div className="panel">
        <h2>編輯個人資料</h2>
        <div className="vertical-form">
          <label>
            名稱
            <input
              disabled={!isEditing}
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
          </label>
          <label>
            性別
            <div style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
              <button
                type="button"
                disabled={!isEditing}
                style={{ 
                  flex: 1, 
                  padding: '8px', 
                  backgroundColor: profile.gender === '男' ? 'var(--primary)' : '#fff',
                  color: profile.gender === '男' ? '#fff' : 'var(--text)',
                  borderColor: profile.gender === '男' ? '#0D47A1' : 'var(--border)',
                  boxShadow: profile.gender === '男' ? '4px 4px 0px #BBDEFB' : '4px 4px 0px #eee',
                  opacity: !isEditing && profile.gender !== '男' ? 0.6 : 1
                }}
                onClick={() => handleGenderChange('男')}
              >
                男
              </button>
              <button
                type="button"
                disabled={!isEditing}
                style={{ 
                  flex: 1, 
                  padding: '8px', 
                  backgroundColor: profile.gender === '女' ? 'var(--primary)' : '#fff',
                  color: profile.gender === '女' ? '#fff' : 'var(--text)',
                  borderColor: profile.gender === '女' ? '#0D47A1' : 'var(--border)',
                  boxShadow: profile.gender === '女' ? '4px 4px 0px #BBDEFB' : '4px 4px 0px #eee',
                  opacity: !isEditing && profile.gender !== '女' ? 0.6 : 1
                }}
                onClick={() => handleGenderChange('女')}
              >
                女
              </button>
            </div>
          </label>
          <label>
            帳號
            <input
              disabled={!isEditing}
              value={profile.account}
              onChange={(e) => setProfile({ ...profile, account: e.target.value })}
            />
          </label>
          <label>
            密碼
            <input
              disabled={!isEditing}
              type="password"
              value={profile.password}
              onChange={(e) => setProfile({ ...profile, password: e.target.value })}
            />
          </label>
          <button className="primary-button" onClick={saveProfile}>
            {isEditing ? '儲存資料' : '編輯資料'}
          </button>
          {isEditing && (
            <button 
              className="secondary-button" 
              style={{ marginTop: '-10px' }} 
              onClick={() => {
                setIsEditing(false);
                fetchProfile(); // 放棄修改，重新讀取
              }}
            >
              取消
            </button>
          )}
        </div>
      </div>

      {status && <div className="status">{status}</div>}
    </div>
  )
}

export default ProfilePage