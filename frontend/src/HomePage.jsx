import { useEffect, useState, useRef } from 'react'

function HomePage() {
  const [gender, setGender] = useState('')
  const [ownedFurniture, setOwnedFurniture] = useState([])
  const [placedFurniture, setPlacedFurniture] = useState([])
  const [isChestOpen, setIsChestOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [draggingItem, setDraggingItem] = useState(null)
  const [resizingItem, setResizingItem] = useState(null)
  const containerRef = useRef(null)
  const [quests, setQuests] = useState([])
  const [isQuestsOpen, setIsQuestsOpen] = useState(false)
  const [dialogue, setDialogue] = useState('今天也要加油喔！✨')
  const [records, setRecords] = useState([])

  const getStatusDialogue = (exerciseRecords) => {
    const today = new Date().toISOString().split('T')[0]
    const hasExercisedToday = exerciseRecords.some(r => r.date === today)

    if (hasExercisedToday) {
      return [
        '太棒了！你今天已經完成運動了，真了不起！🌟',
        '看到你這麼努力，我也覺得充滿力量！🔥',
        '今天的你比昨天更強大喔！💪',
        '運動後的你看起來閃閃發光！✨'
      ]
    } else {
      return [
        '今天還沒動起來嗎？沒關係，等一下一起加油！😊',
        '身體僵硬了嗎？伸展 5 分鐘也會有大改變喔！🧘',
        '小小的開始就是成功的一半，期待你的運動紀錄！🎯',
        '流汗的感覺很棒喔，要不要現在試試看？👟'
      ]
    }
  }

  const changeDialogue = () => {
    const messages = getStatusDialogue(records)
    const randomIndex = Math.floor(Math.random() * messages.length)
    setDialogue(messages[randomIndex])
  }

  const fetchRecords = async () => {
    const userId = localStorage.getItem('userId')
    const res = await fetch('/api/records', {
      headers: { 'X-User-ID': userId }
    })
    if (res.ok) {
      const data = await res.json()
      setRecords(data)
      // 根據記錄更新初始對話
      const messages = getStatusDialogue(data)
      setDialogue(messages[0])
    }
  }

  const fetchProfile = async () => {

    const userId = localStorage.getItem('userId')
    const res = await fetch('/api/profile', {
      headers: { 'X-User-ID': userId }
    })
    if (res.ok) {
      const data = await res.json()
      setGender(data.gender)
    }
  }

  const fetchQuests = async () => {
    const userId = localStorage.getItem('userId')
    const res = await fetch('/api/quests', {
      headers: { 'X-User-ID': userId }
    })
    if (res.ok) {
      const data = await res.json()
      setQuests(data)
      // 如果有未完成的任務，則自動打開
      if (data.some(q => !q.completed)) {
        setIsQuestsOpen(true)
      }
    }
  }

  const completeQuest = async (questId) => {
    const userId = localStorage.getItem('userId')
    const res = await fetch('/api/quests/complete', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'X-User-ID': userId
      },
      body: JSON.stringify({ quest_id: questId })
    })
    if (res.ok) {
      fetchQuests()
      // 可以加上金幣增加的提示
      alert('任務完成！獲得 2 枚金幣 💰')
    }
  }

  const fetchFurniture = async () => {
    const userId = localStorage.getItem('userId')
    const headers = { 'X-User-ID': userId }
    
    const [ownedRes, placedRes] = await Promise.all([
      fetch('/api/furniture/owned', { headers }),
      fetch('/api/furniture/placed', { headers })
    ])

    if (ownedRes.ok) setOwnedFurniture(await ownedRes.ok ? await ownedRes.json() : [])
    if (placedRes.ok) setPlacedFurniture(await placedRes.ok ? await placedRes.json() : [])
  }

  useEffect(() => {
    fetchProfile()
    fetchFurniture()
    fetchQuests()
    fetchRecords()
  }, [])

  const savePlacement = async (updatedList) => {
    const userId = localStorage.getItem('userId')
    await fetch('/api/furniture/placed', {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'X-User-ID': userId
      },
      body: JSON.stringify(updatedList.map(f => ({
        item_id: f.item_id,
        name: f.name,
        image: f.image,
        x: f.x,
        y: f.y,
        width: f.width,
        height: f.height
      }))),
    })
  }

  const placeItem = (item) => {
    // 檢查是否已經擺放過，避免重複 ID
    const newItem = {
      id: Date.now(), // 臨時前端唯一 ID
      item_id: item.item_id || item.id, // 相容處理
      name: item.name,
      image: item.image,
      x: 0.5,
      y: 0.5,
      width: 150,
      height: 150
    }
    const newList = [...placedFurniture, newItem]
    setPlacedFurniture(newList)
    savePlacement(newList)
    setIsChestOpen(false)
    setIsEditMode(true)
  }

  const handleMouseDown = (e, item, action) => {
    if (!isEditMode) return
    e.preventDefault()
    if (action === 'drag') {
      setDraggingItem({ ...item, startX: e.clientX, startY: e.clientY, originalX: item.x, originalY: item.y })
    } else if (action === 'resize') {
      setResizingItem({ ...item, startX: e.clientX, startY: e.clientY, originalWidth: item.width, originalHeight: item.height })
    }
  }

  const handleMouseMove = (e) => {
    if (!isEditMode) return
    const rect = containerRef.current.getBoundingClientRect()

    if (draggingItem) {
      const dx = (e.clientX - draggingItem.startX) / rect.width
      const dy = (e.clientY - draggingItem.startY) / rect.height
      const newList = placedFurniture.map(f => 
        f.id === draggingItem.id ? { ...f, x: Math.max(0, Math.min(1, draggingItem.originalX + dx)), y: Math.max(0, Math.min(1, draggingItem.originalY + dy)) } : f
      )
      setPlacedFurniture(newList)
    } else if (resizingItem) {
      const dw = e.clientX - resizingItem.startX
      const dh = e.clientY - resizingItem.startY
      const newList = placedFurniture.map(f => 
        f.id === resizingItem.id ? { ...f, width: Math.max(50, resizingItem.originalWidth + dw), height: Math.max(50, resizingItem.originalHeight + dh) } : f
      )
      setPlacedFurniture(newList)
    }
  }

  const handleMouseUp = () => {
    if (draggingItem || resizingItem) {
      savePlacement(placedFurniture)
    }
    setDraggingItem(null)
    setResizingItem(null)
  }

  const removeItem = (id) => {
    const newList = placedFurniture.filter(f => f.id !== id)
    setPlacedFurniture(newList)
    savePlacement(newList)
  }

  // 根據性別選擇圖片，預設使用 people.png (女生)
  const peopleImage = gender === '男' ? '/assets/people2.png' : '/assets/people.png'

  // 處理家具庫存邏輯：合併重複項目並計算剩餘可用數量
  const getInventory = () => {
    const inventoryMap = {}
    
    // 統計總共擁有的數量
    ownedFurniture.forEach(item => {
      const id = item.item_id || item.id
      if (!inventoryMap[id]) {
        inventoryMap[id] = { ...item, total: 0, placed: 0 }
      }
      inventoryMap[id].total += 1
    })

    // 統計已擺放的數量
    placedFurniture.forEach(item => {
      const id = item.item_id
      if (inventoryMap[id]) {
        inventoryMap[id].placed += 1
      }
    })

    // 過濾出還有剩餘數量的家具
    return Object.values(inventoryMap).filter(item => item.total > item.placed)
  }

  const inventory = getInventory()

  return (
    <div 
      className="page-container home-page" 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{ 
        position: 'relative', 
        overflow: 'hidden', 
        height: 'calc(100vh - 60px)', // 扣除可能的外層 padding 或導覽
        width: '100%',
        margin: 0,
        padding: 0,
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <style>{`
        .home-page {
          overflow: hidden !important;
          height: 100vh !important;
        }
        .content-area {
          padding: 0 !important;
          overflow: hidden !important;
        }
        .inventory-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }
        .inventory-modal {
          max-width: 800px !important;
          width: 90% !important;
        }
        .item-count-tag {
          background: var(--primary);
          color: white;
          padding: 2px 8px;
          border-radius: 10px;
          font-size: 0.8rem;
          margin-top: 5px;
          display: inline-block;
        }
        .speech-bubble {
          position: absolute;
          bottom: 105%;
          left: 50%;
          transform: translateX(-50%);
          background: white;
          border: 4px solid var(--primary);
          padding: 15px 25px;
          border-radius: 20px;
          min-width: 200px;
          text-align: center;
          font-family: 'ZCOOL KuaiLe', sans-serif;
          font-size: 1.2rem;
          box-shadow: 6px 6px 0px rgba(30, 136, 229, 0.2);
          z-index: 10;
          cursor: pointer;
          white-space: nowrap;
          pointer-events: auto !important;
        }
        .speech-bubble::after {
          content: '';
          position: absolute;
          bottom: -15px;
          left: 50%;
          transform: translateX(-50%);
          border-left: 15px solid transparent;
          border-right: 15px solid transparent;
          border-top: 15px solid var(--primary);
        }
        .people-container {
          cursor: pointer;
        }
      `}</style>

      {/* 右上角寶箱按鈕 */}
      <div style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 100, display: 'flex', gap: '10px' }}>
        <button 
          className="primary-button" 
          onClick={() => setIsEditMode(!isEditMode)}
          style={{ backgroundColor: isEditMode ? '#FF6B6B' : 'var(--primary)', padding: '8px 15px', fontSize: '0.9rem' }}
        >
          {isEditMode ? '💡 儲存配置' : '🏗️ 佈置模式'}
        </button>
        <button 
          className="chest-btn" 
          onClick={() => setIsChestOpen(true)}
          style={{
            fontSize: '2.5rem',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            filter: 'drop-shadow(2px 2px 0px rgba(0,0,0,0.2))'
          }}
        >
          🧳
        </button>
      </div>

      <div className="home-image-container" style={{ position: 'relative', width: '100%', height: '100%', flex: 1 }}>
        <img src="/assets/home.png" alt="Home Page Design" className="home-design-image" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        
        {/* 角色 - 回歸正中間靜態狀態 */}
        <div 
          className="people-container" 
          onClick={changeDialogue}
          style={{ 
            position: 'absolute', 
            top: '50%', 
            left: '50%', 
            bottom: 'auto',
            height: 'auto',
            transform: 'translate(-50%, -50%)', 
            zIndex: 5,
            pointerEvents: 'auto' 
          }}
        >
          {/* 對話框 */}
          <div className="speech-bubble">
            {dialogue}
          </div>
          <img src={peopleImage} alt="People" className="people-image" style={{ height: '500px' }} />
        </div>

        {/* 已擺放家具 */}
        {placedFurniture.map((item) => (
          <div 
            key={item.id}
            style={{
              position: 'absolute',
              left: `${item.x * 100}%`,
              top: `${item.y * 100}%`,
              width: `${item.width}px`,
              height: `${item.height}px`,
              transform: 'translate(-50%, -50%)',
              cursor: isEditMode ? 'move' : 'default',
              border: isEditMode ? '2px dashed #FFD700' : 'none',
              zIndex: 10,
              userSelect: 'none'
            }}
            onMouseDown={(e) => handleMouseDown(e, item, 'drag')}
          >
            <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', pointerEvents: 'none' }} />
            {isEditMode && (
              <>
                <div 
                  style={{
                    position: 'absolute',
                    bottom: '-10px',
                    right: '-10px',
                    width: '20px',
                    height: '20px',
                    backgroundColor: '#FFD700',
                    cursor: 'nwse-resize',
                    zIndex: 20
                  }}
                  onMouseDown={(e) => { e.stopPropagation(); handleMouseDown(e, item, 'resize'); }}
                />
                <button 
                  style={{
                    position: 'absolute',
                    top: '-15px',
                    right: '-15px',
                    width: '30px',
                    height: '30px',
                    backgroundColor: '#FF6B6B',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    fontSize: '20px',
                    lineHeight: '1',
                    zIndex: 20
                  }}
                  onClick={(e) => { e.stopPropagation(); removeItem(item.id); }}
                >
                  ×
                </button>
              </>
            )}
          </div>
        ))}
      </div>

      {/* 寶箱懸浮視窗 */}
      {isChestOpen && (
        <div className="modal-overlay" style={{ zIndex: 1000 }}>
          <div className="modal-content inventory-modal" style={{ maxHeight: '80vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2>我的家具庫 (寶箱)</h2>
              <button className="secondary-button" onClick={() => setIsChestOpen(false)}>關閉</button>
            </div>
            
            <div className="inventory-grid">
              {inventory.length === 0 ? (
                <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px' }}>目前沒有可擺放的家具。</p>
              ) : (
                inventory.map((item) => (
                  <div 
                    key={item.item_id || item.id} 
                    className="item-card" 
                    style={{ padding: '20px', cursor: 'pointer', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                    onClick={() => placeItem(item)}
                  >
                    <img src={item.image} alt={item.name} style={{ width: '100px', height: '100px', marginBottom: '10px' }} />
                    <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{item.name}</div>
                    <div className="item-count-tag">數量: {item.total - item.placed}</div>
                    <button className="primary-button" style={{ fontSize: '14px', padding: '8px 20px', marginTop: '15px', width: '100%' }}>擺放</button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      {/* 每日任務懸浮視窗 */}
      {isQuestsOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="modal-content" style={{ maxWidth: '500px', width: '90%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0 }}>📅 每日任務</h2>
              <button className="secondary-button" onClick={() => setIsQuestsOpen(false)}>關閉</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {quests.map((quest) => (
                <div 
                  key={quest.quest_id} 
                  className="item-card" 
                  style={{ 
                    padding: '15px', 
                    flexDirection: 'row', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    opacity: quest.completed ? 0.6 : 1,
                    backgroundColor: quest.completed ? '#f0f0f0' : 'white'
                  }}
                >
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{quest.title}</div>
                    <div style={{ fontSize: '0.9rem', color: '#666' }}>{quest.description}</div>
                    <div style={{ color: '#D4AF37', fontWeight: 'bold', marginTop: '5px' }}>獎勵: {quest.reward} 枚金幣 💰</div>
                  </div>
                  <button 
                    className="primary-button" 
                    disabled={quest.completed}
                    onClick={() => completeQuest(quest.quest_id)}
                    style={{ 
                      fontSize: '0.9rem', 
                      padding: '8px 15px',
                      backgroundColor: quest.completed ? '#999' : 'var(--primary)',
                      borderColor: quest.completed ? '#777' : '#0D47A1'
                    }}
                  >
                    {quest.completed ? '已完成' : '領取獎勵'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HomePage