import { useEffect, useState } from 'react'

function RecordsPage() {
  const [profile, setProfile] = useState({
    name: '',
    account: '',
    password: '',
    gender: '',
    height: 175,
    weight: 70,
  })
  const [records, setRecords] = useState([])
  const [status, setStatus] = useState('')
  const [waterCups, setWaterCups] = useState(0)
  const [cupVolume, setCupVolume] = useState(250) // 預設 250cc
  const [isWaterFull, setIsWaterFull] = useState(false)
  const [rewardStatus, setRewardStatus] = useState({ can_claim: false, consecutive_days: 0, already_claimed: false })
  const [newRecord, setNewRecord] = useState({
    date: new Date().toISOString().slice(0, 10),
    exercise_type: '健身',
    minutes: 30, // UI 顯示為分鐘，存入 state
  })

  // MET 值估算
  const MET_VALUES = {
    '健身': 5.0,
    '拉伸': 2.3,
  }

  const fetchWater = async () => {
    const userId = localStorage.getItem('userId')
    const today = new Date().toISOString().split('T')[0]
    const [waterRes, rewardRes] = await Promise.all([
      fetch(`/api/water?date=${today}`, { headers: { 'X-User-ID': userId } }),
      fetch('/api/water/reward-status', { headers: { 'X-User-ID': userId } })
    ])

    if (waterRes.ok) {
      const data = await waterRes.json()
      setWaterCups(data.cups)
    }
    if (rewardRes.ok) {
      setRewardStatus(await rewardRes.json())
    }
  }

  const addWater = async () => {
    if (isWaterFull) return // 如果正在動畫中則不重複點擊

    const userId = localStorage.getItem('userId')
    const today = new Date().toISOString().split('T')[0]
    const newCups = waterCups + 1
    
    // 🚀 樂觀更新 (Optimistic UI Update)：立刻讓畫面數字更新，不用等後端 API 回應
    setWaterCups(newCups)
    
    // 啟動 1 秒動畫 (填滿、閃爍後倒乾，讓後續點擊更流暢)
    setIsWaterFull(true)
    setTimeout(() => setIsWaterFull(false), 1000)

    try {
      const res = await fetch('/api/water', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-User-ID': userId
        },
        body: JSON.stringify({ date: today, cups: newCups }),
      })
      if (res.ok) {
        fetchWater() // 更新連續天數與獎勵狀態
      } else {
        // 如果 API 呼叫失敗，還原成原本的杯數
        setWaterCups(waterCups)
      }
    } catch (err) {
      // 發生網路錯誤，還原成原本的杯數
      setWaterCups(waterCups)
    }
  }

  const claimReward = async () => {
    const userId = localStorage.getItem('userId')
    const res = await fetch('/api/water/claim-reward', {
      method: 'POST',
      headers: { 'X-User-ID': userId }
    })
    if (res.ok) {
      alert('恭喜！獲得週連續喝水獎勵 5 枚金幣 💰')
      fetchWater()
      fetchProfile() // 更新金幣顯示
    }
  }

  const resetWater = async () => {
    const userId = localStorage.getItem('userId')
    const today = new Date().toISOString().split('T')[0]
    const res = await fetch('/api/water', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'X-User-ID': userId
      },
      body: JSON.stringify({ date: today, cups: 0 }),
    })
    if (res.ok) {
      setWaterCups(0)
    }
  }

  // 格式化顯示時間的函式
  const formatDuration = (totalSeconds) => {
    if (totalSeconds === 0) return '0秒'
    if (totalSeconds < 60) return `${totalSeconds}秒`
    
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    
    if (secs === 0) {
      return mins === 1 ? '一分鐘' : `${mins}分鐘`
    }
    return `${mins}分${secs}秒`
  }

  const fetchProfile = async () => {
    const userId = localStorage.getItem('userId')
    const res = await fetch('/api/profile', {
      headers: { 'X-User-ID': userId }
    })
    if (res.ok) {
      const data = await res.json()
      setProfile(data)
    }
  }

  const updateProfile = async () => {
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
    } else {
      setStatus('更新個人資料失敗')
    }
  }

  const fetchRecords = async () => {
    const userId = localStorage.getItem('userId')
    const res = await fetch('/api/records', {
      headers: { 'X-User-ID': userId }
    })
    if (res.ok) {
      setRecords(await res.json())
    }
  }

  useEffect(() => {
    fetchProfile()
    fetchRecords()
    fetchWater()
  }, [])

  const addRecord = async () => {
    if (isNaN(newRecord.minutes)) {
      setStatus('請輸入有效的運動時長')
      return
    }

    try {
      const userId = localStorage.getItem('userId')
      // 手動輸入的是分鐘，存入後端前轉為秒
      const recordToSend = {
        ...newRecord,
        minutes: newRecord.minutes * 60
      }

      const res = await fetch('/api/records', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-User-ID': userId
        },
        body: JSON.stringify(recordToSend),
      })
      if (res.ok) {
        setStatus('運動紀錄已新增')
        setNewRecord({ ...newRecord, minutes: 30 })
        fetchRecords()
      } else {
        const errorData = await res.json().catch(() => ({}))
        setStatus(`新增紀錄失敗: ${errorData.detail || res.statusText || '伺服器錯誤'}`)
      }
    } catch (err) {
      setStatus('新增紀錄時發生網路錯誤')
    }
  }

  const bmi = profile.height > 0 ? (profile.weight / ((profile.height / 100) ** 2)).toFixed(2) : '--'

  const getBMIStatus = (bmiValue) => {
    if (bmiValue === '--') return { text: '--', color: 'inherit', suggestion: '' }
    const val = parseFloat(bmiValue)
    if (val < 18.5) return { 
      text: '過輕', 
      color: '#1E88E5', 
      suggestion: '建議適量增加熱量攝取，並進行肌肉強化訓練。' 
    } 
    if (val < 24) return { 
      text: '正常範圍', 
      color: '#4CAF50', 
      suggestion: '體重正常，請繼續保持均衡飲食與規律運動。' 
    }
    if (val < 27) return { 
      text: '過重', 
      color: '#FF9800', 
      suggestion: '建議調整飲食比例，減少精緻澱粉，並增加有氧運動量。' 
    }
    if (val < 30) return { 
      text: '輕度肥胖', 
      color: '#FF5722', 
      suggestion: '建議諮詢營養師，建立減重計畫，逐步增加活動量。' 
    }
    if (val < 35) return { 
      text: '中度肥胖', 
      color: '#F44336', 
      suggestion: '建議進行健康檢查，並在專業指導下進行低衝擊運動。' 
    }
    return { 
      text: '重度肥胖', 
      color: '#B71C1C', 
      suggestion: '建議醫療介入，配合專業團隊進行體重管理。' 
    }
  }

  const bmiStatus = getBMIStatus(bmi)

  // 圖表連動邏輯：計算本週 (週一至週日) 的數據
  const getLocalDateString = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const getCurrentWeekDates = () => {
    const now = new Date()
    const day = now.getDay() // 0 (日) 到 6 (六)
    // 計算與週一的距離，週日(0)需要特別處理為 -6
    const diff = now.getDate() - day + (day === 0 ? -6 : 1)
    const monday = new Date(now.setDate(diff))
    
    const week = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday)
      d.setDate(monday.getDate() + i)
      week.push(getLocalDateString(d))
    }
    return week
  }

  const weekDates = getCurrentWeekDates()
  const daysMap = ['一', '二', '三', '四', '五', '六', '日']
  
  const getChartData = (type) => {
    return weekDates.map(dateStr => {
      const totalSeconds = records
        .filter(r => r.date === dateStr && r.exercise_type === type)
        .reduce((sum, r) => sum + r.minutes, 0)
      // 圖表顯示單位為「分鐘」，所以除以 60
      return parseFloat((totalSeconds / 60).toFixed(2))
    })
  }

  const stretchMinutes = getChartData('拉伸')
  const fitnessMinutes = getChartData('健身')
  // maxVal 設為分鐘
  const maxVal = Math.max(...stretchMinutes, ...fitnessMinutes, 1)

  // 日曆邏輯
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate()
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay()

  const renderCalendar = () => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const daysInMonth = getDaysInMonth(year, month)
    const firstDay = getFirstDayOfMonth(year, month)
    
    // 調整第一天，讓週一作為 0
    const startDay = firstDay === 0 ? 6 : firstDay - 1
    
    const days = []
    // 填充空白
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-cell other-month"></div>)
    }
    
    // 填充日期
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      const dayRecords = records.filter(r => r.date === dateStr)
      
      // 依運動類型分組並加總時間
      const grouped = dayRecords.reduce((acc, r) => {
        if (!acc[r.exercise_type]) {
          acc[r.exercise_type] = 0
        }
        acc[r.exercise_type] += r.minutes
        return acc
      }, {})
      
      days.push(
        <div key={d} className="calendar-cell">
          <div className="calendar-date-num">{d}</div>
          <div className="calendar-events">
            {Object.entries(grouped).map(([type, totalSeconds]) => (
              <div key={type} className={`event-tag ${type === '健身' ? 'fitness' : 'stretch'}`}>
                {type} {formatDuration(totalSeconds)}
              </div>
            ))}
          </div>
        </div>
      )
    }
    return days
  }

  const changeMonth = (offset) => {
    setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + offset)))
  }

  // 計算卡路里消耗 (公式: MET * weight * (minutes/60))
  const getCaloriesData = (type) => {
    return weekDates.map(dateStr => {
      const totalSeconds = records
        .filter(r => r.date === dateStr && r.exercise_type === type)
        .reduce((sum, r) => sum + r.minutes, 0)
      const minutes = totalSeconds / 60
      const met = MET_VALUES[type] || 3.0
      return parseFloat((met * profile.weight * (minutes / 60)).toFixed(1))
    })
  }

  const stretchCalories = getCaloriesData('拉伸')
  const fitnessCalories = getCaloriesData('健身')
  const maxCalVal = Math.max(...stretchCalories, ...fitnessCalories, 10)

  // 每週週報邏輯
  const generateWeeklyReport = () => {
    const totalMinutes = records
      .filter(r => weekDates.includes(r.date))
      .reduce((sum, r) => sum + r.minutes / 60, 0)
    
    const prevWeekDates = weekDates.map(d => {
      const date = new Date(d)
      date.setDate(date.getDate() - 7)
      return getLocalDateString(date)
    })

    const prevTotalMinutes = records
      .filter(r => prevWeekDates.includes(r.date))
      .reduce((sum, r) => sum + r.minutes / 60, 0)

    const diff = totalMinutes - prevTotalMinutes
    const trend = diff >= 0 ? '上升' : '下降'
    
    return {
      totalMinutes: totalMinutes.toFixed(1),
      diff: Math.abs(diff).toFixed(1),
      trend,
      suggestion: totalMinutes > 150 ? '太棒了！您已達到每週建議運動量。' : '加油！離每週 150 分鐘的目標還差一點。'
    }
  }

  const weeklyReport = generateWeeklyReport()

  return (
    <div className="page-container">
      <style>{`
        .water-section {
          display: flex;
          align-items: center;
          gap: 30px;
          background: #E3F2FD;
          padding: 20px;
          border-radius: 20px;
          border: 4px solid var(--primary);
        }
        .pixel-cup {
          width: 80px;
          height: 100px;
          background: #fff;
          border: 4px solid #333;
          position: relative;
          cursor: pointer;
          transition: transform 0.1s;
        }
        .pixel-cup:active { transform: scale(0.95); }
        .water-fill {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          background: #2196F3;
          transition: height 0.3s;
        }
        .report-card {
          background: #F1F8E9;
          border: 4px solid #4CAF50;
          padding: 20px;
          border-radius: 15px;
        }
        .calorie-chart .bar-fill {
          background: #FF7043;
          border-top-color: #D84315;
        }
      `}</style>

      <h1>運動紀錄</h1>
      
      {/* 喝水提醒 */}
      <div className="panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>💧 每日喝水紀錄</h2>
          <div style={{ background: '#FFF9C4', padding: '10px 20px', borderRadius: '15px', border: '3px solid #FBC02D', fontSize: '1.1rem' }}>
            🔥 連續喝水：<strong>{rewardStatus.consecutive_days}</strong> 天
          </div>
        </div>

        <div className="water-section" style={{ position: 'relative' }}>
          <div className="pixel-cup" onClick={addWater} style={{ 
            width: '100px', 
            height: '130px', 
            borderWidth: '6px',
            borderColor: isWaterFull ? '#2196F3' : '#333',
            boxShadow: isWaterFull ? '0 0 20px #2196F3' : 'none'
          }}>
            <div className="water-fill" style={{ 
              height: isWaterFull ? '100%' : '0%',
              backgroundColor: '#2196F3',
              boxShadow: 'inset 0 10px 10px rgba(255,255,255,0.3)'
            }}></div>
            {isWaterFull && (
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '2rem' }}>✨</div>
            )}
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 'bold', marginBottom: '10px' }}>
               今日已喝: <span style={{ color: 'var(--primary)', fontSize: '2.2rem' }}>{waterCups}</span> 杯
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
              <label style={{ fontSize: '1.1rem' }}>設定杯子容量：</label>
              <input 
                type="number" 
                value={cupVolume} 
                onChange={(e) => setCupVolume(parseInt(e.target.value) || 0)}
                style={{ width: '100px', fontSize: '1.1rem', padding: '5px' }}
              />
              <span style={{ fontSize: '1.1rem' }}>cc</span>
            </div>

            <div style={{ fontSize: '1.1rem', color: '#666' }}>
              總飲水量：<strong>{waterCups * cupVolume}</strong> cc
            </div>
            
            <button className="secondary-button" style={{ marginTop: '15px', padding: '8px 20px' }} onClick={resetWater}>重置今日</button>
          </div>

          {/* 週獎勵區域 */}
          {rewardStatus.can_claim && !rewardStatus.already_claimed && (
            <div style={{ 
              position: 'absolute', 
              right: '20px', 
              top: '50%', 
              transform: 'translateY(-50%)',
              textAlign: 'center',
              animation: 'bounce 1s infinite'
            }}>
              <div style={{ fontSize: '3rem' }}>🎁</div>
              <button className="primary-button" onClick={claimReward}>領取週獎勵 (5金幣)</button>
            </div>
          )}
          {rewardStatus.already_claimed && (
            <div style={{ position: 'absolute', right: '20px', color: '#4CAF50', fontWeight: 'bold' }}>
              ✅ 本週獎勵已領取
            </div>
          )}
        </div>
        <style>{`
          @keyframes bounce {
            0%, 100% { transform: translateY(-50%) scale(1); }
            50% { transform: translateY(-60%) scale(1.1); }
          }
        `}</style>
      </div>

      {/* 身體數據橫條 */}
      <div className="panel">
        <h2>身體數據與 BMI</h2>
        <div className="horizontal-form">
          <label>
            身高 (cm)
            <input
              type="number"
              value={profile.height}
              onChange={(e) => setProfile({ ...profile, height: parseFloat(e.target.value) })}
            />
          </label>
          <label>
            體重 (kg)
            <input
              type="number"
              value={profile.weight}
              onChange={(e) => setProfile({ ...profile, weight: parseFloat(e.target.value) })}
            />
          </label>
          <div className="horizontal-metrics">
            <div className="metric-item">
              <strong>BMI:</strong> {bmi} 
              <span style={{ 
                marginLeft: '15px', 
                color: bmiStatus.color, 
                padding: '2px 8px',
                border: `2px solid ${bmiStatus.color}`,
                borderRadius: '4px',
                backgroundColor: '#fff'
              }}>
                {bmiStatus.text}
              </span>
              {bmiStatus.suggestion && (
                <div style={{ 
                  marginTop: '15px', 
                  fontSize: '1.1rem', 
                  color: '#333',
                  padding: '12px 16px',
                  backgroundColor: '#fff',
                  borderRadius: '8px',
                  border: `2px solid ${bmiStatus.color}`,
                  boxShadow: `4px 4px 0px ${bmiStatus.color}22`,
                  lineHeight: '1.5'
                }}>
                  <span style={{ color: bmiStatus.color, marginRight: '8px' }}>💡 專業建議：</span>
                  {bmiStatus.suggestion}
                </div>
              )}
            </div>
          </div>
          <button className="primary-button" onClick={updateProfile}>儲存數據</button>
        </div>
      </div>

      {/* 2. 新增紀錄橫條 */}
      <div className="panel">
        <h2>新增運動紀錄</h2>
        <div className="horizontal-form">
          <label>
            日期
            <input
              type="date"
              value={newRecord.date}
              onChange={(e) => setNewRecord({ ...newRecord, date: e.target.value })}
            />
          </label>
          <label>
            運動類型
            <select
              value={newRecord.exercise_type}
              onChange={(e) => setNewRecord({ ...newRecord, exercise_type: e.target.value })}
            >
              <option value="健身">健身</option>
              <option value="拉伸">拉伸</option>
            </select>
          </label>
          <label>
            時長 (分鐘)
            <input
              type="number"
              value={newRecord.minutes}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10)
                setNewRecord({ ...newRecord, minutes: isNaN(val) ? 0 : val })
              }}
            />
          </label>
          <button className="secondary-button" onClick={addRecord}>新增紀錄</button>
        </div>
      </div>

      {/* 3. 圖表橫條 */}
      <div className="panel">
        <h2>本週運動統計 (分鐘)</h2>
        <div className="chart-strip">
          <div className="bar-chart">
            <h3 className="chart-title">拉伸時長</h3>
            <div className="chart-container">
              {weekDates.map((dateStr, index) => {
                const dayLabel = daysMap[index]
                const value = stretchMinutes[index]
                const barHeight = (value / maxVal) * 100
                return (
                  <div className="bar-item" key={`stretch-${dateStr}`}>
                    <div className="bar-value-wrapper">
                      <div className="bar-fill" style={{ height: `${barHeight}%` }}>
                        {value > 0 && <span className="bar-text">{value}</span>}
                      </div>
                    </div>
                    <span className="bar-label">{dayLabel}</span>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="bar-chart">
            <h3 className="chart-title">健身時長</h3>
            <div className="chart-container">
              {weekDates.map((dateStr, index) => {
                const dayLabel = daysMap[index]
                const value = fitnessMinutes[index]
                const barHeight = (value / maxVal) * 100
                return (
                  <div className="bar-item" key={`fitness-${dateStr}`}>
                    <div className="bar-value-wrapper">
                      <div className="bar-fill" style={{ height: `${barHeight}%` }}>
                        {value > 0 && <span className="bar-text">{value}</span>}
                      </div>
                    </div>
                    <span className="bar-label">{dayLabel}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 4. 歷史紀錄日曆 */}
      <div className="panel">
        <h2>運動歷史日曆</h2>
        <div className="calendar-container">
          <div className="calendar-header">
            <button className="calendar-nav-btn" onClick={() => changeMonth(-1)}>上個月</button>
            <span>{currentMonth.getFullYear()} 年 {currentMonth.getMonth() + 1} 月</span>
            <button className="calendar-nav-btn" onClick={() => changeMonth(1)}>下個月</button>
          </div>
          <div className="calendar-grid">
            {['一', '二', '三', '四', '五', '六', '日'].map(d => (
              <div key={d} className="calendar-day-label">{d}</div>
            ))}
            {renderCalendar()}
          </div>
        </div>
      </div>

      {/* 5. 卡路里消耗圖表 */}
      <div className="panel">
        <h2>🔥 本週卡路里消耗 (kcal)</h2>
        <div className="chart-strip calorie-chart">
          <div className="bar-chart">
            <h3 className="chart-title" style={{ color: '#FF7043' }}>拉伸消耗</h3>
            <div className="chart-container">
              {weekDates.map((dateStr, index) => {
                const dayLabel = daysMap[index]
                const value = stretchCalories[index]
                const barHeight = (value / maxCalVal) * 100
                return (
                  <div className="bar-item" key={`cal-stretch-${dateStr}`}>
                    <div className="bar-value-wrapper">
                      <div className="bar-fill" style={{ height: `${barHeight}%` }}>
                        {value > 0 && <span className="bar-text">{value}</span>}
                      </div>
                    </div>
                    <span className="bar-label">{dayLabel}</span>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="bar-chart">
            <h3 className="chart-title" style={{ color: '#FF7043' }}>健身消耗</h3>
            <div className="chart-container">
              {weekDates.map((dateStr, index) => {
                const dayLabel = daysMap[index]
                const value = fitnessCalories[index]
                const barHeight = (value / maxCalVal) * 100
                return (
                  <div className="bar-item" key={`cal-fitness-${dateStr}`}>
                    <div className="bar-value-wrapper">
                      <div className="bar-fill" style={{ height: `${barHeight}%` }}>
                        {value > 0 && <span className="bar-text">{value}</span>}
                      </div>
                    </div>
                    <span className="bar-label">{dayLabel}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 6. 每週運動週報 */}
      <div className="panel">
        <h2>📊 上週運動回顧</h2>
        <div className="report-card">
          <div style={{ fontSize: '1.2rem', lineHeight: '2' }}>
            本週總運動量：<strong style={{ fontSize: '1.5rem', color: 'var(--primary)' }}>{weeklyReport.totalMinutes}</strong> 分鐘<br />
            相較於上週：{weeklyReport.trend === '上升' ? '📈' : '📉'} <strong>{weeklyReport.trend}</strong> 了 <strong>{weeklyReport.diff}</strong> 分鐘<br />
            <div style={{ marginTop: '10px', padding: '10px', background: '#fff', borderRadius: '10px', borderLeft: '8px solid #4CAF50' }}>
              🎯 <strong>運動建議：</strong>{weeklyReport.suggestion}
            </div>
          </div>
        </div>
      </div>

      {status && <div className="status">{status}</div>}
    </div>
  )
}

export default RecordsPage
