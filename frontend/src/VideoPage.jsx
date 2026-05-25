import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { useState, useRef, useEffect } from 'react'

function VideoPage() {
  const { filename } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  
  const exerciseName = location.state?.exerciseName || '運動教學'

  const videoRef = useRef(null)
  const [canClaim, setCanClaim] = useState(false)
  const [claimed, setClaimed] = useState(false)
  const [lastTime, setLastTime] = useState(0)

  // 自定義控制項狀態
  const [isPlaying, setIsPlaying] = useState(true)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)

  const [hasAutoRecorded, setHasAutoRecorded] = useState(false)
  const lastTimeRef = useRef(0)
  const hasRecordedRef = useRef(false)

  // 紀錄運動的函式
  const recordExercise = async (seconds) => {
    if (seconds < 1 || hasRecordedRef.current) return
    
    try {
      const userId = localStorage.getItem('userId')
      const exerciseType = location.state?.type || '健身'

      const res = await fetch('/api/records', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-User-ID': userId
        },
        body: JSON.stringify({
          date: new Date().toISOString().split('T')[0],
          exercise_type: exerciseType,
          minutes: Math.floor(seconds)
        }),
      })

      if (res.ok) {
        hasRecordedRef.current = true
        setHasAutoRecorded(true)
      }
    } catch (err) {
      console.error('Failed to record exercise:', err)
    }
  }

  useEffect(() => {
    return () => {
      if (!hasRecordedRef.current && lastTimeRef.current >= 1) {
        const userId = localStorage.getItem('userId')
        const exerciseType = location.state?.type || '健身'
        const seconds = Math.floor(lastTimeRef.current)
        
        fetch('/api/records', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'X-User-ID': userId
          },
          body: JSON.stringify({
            date: new Date().toISOString().split('T')[0],
            exercise_type: exerciseType,
            minutes: seconds
          }),
          keepalive: true
        })
      }
    }
  }, [location.state?.type])

  const togglePlay = () => {
    if (videoRef.current.paused) {
      videoRef.current.play()
      setIsPlaying(true)
    } else {
      videoRef.current.pause()
      setIsPlaying(false)
    }
  }

  const handleTimeUpdate = () => {
    const video = videoRef.current
    if (!video) return

    setCurrentTime(video.currentTime)
    lastTimeRef.current = video.currentTime

    if (video.currentTime > lastTime + 1.2) {
      video.currentTime = lastTime
    } else {
      setLastTime(video.currentTime)
    }
  }

  const handleLoadedMetadata = () => {
    setDuration(videoRef.current.duration)
  }

  const handleSeek = (e) => {
    // 禁止快轉邏輯：只能往回跳，不能往後跳超過當前進度
    const newTime = parseFloat(e.target.value)
    if (newTime <= lastTime) {
      videoRef.current.currentTime = newTime
      setCurrentTime(newTime)
    }
  }

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value)
    setVolume(newVolume)
    videoRef.current.volume = newVolume
    setIsMuted(newVolume === 0)
  }

  const formatTime = (time) => {
    const mins = Math.floor(time / 60)
    const secs = Math.floor(time % 60)
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`
  }

  const handleEnded = () => {
    setCanClaim(true)
    setIsPlaying(false)
    recordExercise(videoRef.current.duration)
  }

  const claimReward = async () => {
    if (claimed) return
    try {
      const userId = localStorage.getItem('userId')
      if (!hasRecordedRef.current) {
        await recordExercise(videoRef.current.currentTime)
      }
      const profileRes = await fetch('/api/profile', {
        headers: { 'X-User-ID': userId }
      })
      if (profileRes.ok) {
        const profile = await profileRes.json()
        const updatedProfile = {
          ...profile,
          coins: (profile.coins || 0) + 5
        }
        const updateRes = await fetch('/api/profile', {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'X-User-ID': userId
          },
          body: JSON.stringify(updatedProfile),
        })
        if (updateRes.ok) {
          setClaimed(true)
          alert('領取成功！獲得 5 枚金幣 💰')
          navigate(-1)
        }
      }
    } catch (err) {
      console.error('Failed to claim reward:', err)
    }
  }

  return (
    <div className="video-page" style={{ 
      padding: 0, 
      position: 'relative', 
      height: '100vh', 
      background: '#1a1a1a', 
      width: '100%', 
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <style>{`
        @keyframes popIn {
          from { transform: translate(-50%, -50%) scale(0.5); opacity: 0; }
          to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        }
        
        /* 像素風進度條樣式 */
        .pixel-progress-container {
          width: 100%;
          height: 24px;
          background: #444;
          border: 4px solid #fff;
          position: relative;
          cursor: pointer;
          image-rendering: pixelated;
          margin-bottom: 10px;
        }
        .pixel-progress-fill {
          height: 100%;
          background: var(--primary);
          transition: width 0.1s linear;
          image-rendering: pixelated;
          border-right: 4px solid #0D47A1;
        }
        .pixel-slider {
          -webkit-appearance: none;
          width: 100%;
          height: 100%;
          background: transparent;
          position: absolute;
          top: 0;
          left: 0;
          margin: 0;
          cursor: pointer;
          z-index: 5;
        }
        .pixel-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 16px;
          height: 32px;
          background: #FFD700;
          border: 4px solid #B8860B;
          cursor: pointer;
          margin-top: -4px;
        }
        
        .video-controls-panel {
          width: 90%;
          max-width: 1000px;
          background: #333;
          border: 4px solid #fff;
          padding: 15px;
          margin-top: -4px;
          box-shadow: 8px 8px 0px rgba(0,0,0,0.5);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        
        .controls-row {
          display: flex;
          align-items: center;
          gap: 20px;
          color: #fff;
          font-family: 'ZCOOL KuaiLe', sans-serif;
        }
        
        .control-btn {
          background: #fff;
          color: var(--primary);
          border: 4px solid var(--primary);
          padding: 5px 15px;
          cursor: pointer;
          font-size: 1.2rem;
          box-shadow: 4px 4px 0px var(--primary);
        }
        .control-btn:active {
          transform: translate(2px, 2px);
          box-shadow: none;
        }
      `}</style>

      {/* 返回按鈕 */}
      <button 
        onClick={() => navigate(-1)}
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          zIndex: 100,
          background: '#fff',
          border: '4px solid var(--primary)',
          width: '50px',
          height: '50px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          fontSize: '24px',
          color: 'var(--primary)',
          boxShadow: '4px 4px 0px var(--primary)'
        }}
      >
        ←
      </button>

      {/* 影片標題 */}
      <h2 style={{ 
        color: '#fff', 
        marginBottom: '20px', 
        fontFamily: 'Mochiy Pop One',
        textShadow: '4px 4px 0px var(--primary)'
      }}>
        {exerciseName}
      </h2>

      {/* 影片容器 */}
      <div style={{ position: 'relative', width: '90%', maxWidth: '1000px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <video 
          ref={videoRef}
          key={filename}
          autoPlay 
          playsInline
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleEnded}
          style={{ width: '100%', border: '8px solid #fff', background: '#000' }}
          onContextMenu={(e) => e.preventDefault()}
        >
          <source src={`/assets/${filename}`} type="video/mp4" />
        </video>

        {/* 自定義控制面板 */}
        <div className="video-controls-panel">
          {/* 進度條 */}
          <div className="pixel-progress-container">
            <div className="pixel-progress-fill" style={{ width: `${(currentTime / duration) * 100}%` }}></div>
            <input 
              type="range" 
              className="pixel-slider"
              min="0"
              max={duration || 0}
              step="0.1"
              value={currentTime}
              onChange={handleSeek}
            />
          </div>

          <div className="controls-row">
            <button className="control-btn" onClick={togglePlay}>
              {isPlaying ? '⏸ 暫停' : '▶ 播放'}
            </button>
            
            <div style={{ fontSize: '1.2rem', minWidth: '100px' }}>
              {formatTime(currentTime)} / {formatTime(duration)}
            </div>

            <div style={{ flex: 1 }}></div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span>🔊</span>
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.1" 
                value={volume} 
                onChange={handleVolumeChange}
                style={{ width: '80px' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 領取獎勵彈窗 */}
      {canClaim && !claimed && (
        <div className="modal-overlay">
          <div className="modal-content" style={{
            background: '#fff',
            padding: '40px',
            border: '8px solid #FFD700',
            boxShadow: '10px 10px 0px #B8860B',
            textAlign: 'center',
            maxWidth: '400px'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '10px' }}>🏆</div>
            <h3 style={{ color: 'var(--primary)', marginBottom: '10px', fontSize: '2rem', fontFamily: 'Mochiy Pop One' }}>太棒了！</h3>
            <p style={{ fontSize: '1.2rem', marginBottom: '25px', color: '#333' }}>您已完整完成本次運動教學</p>
            <button 
              onClick={claimReward}
              className="primary-button"
              style={{ width: '100%', fontSize: '1.5rem', backgroundColor: '#FFD700', color: '#000', border: '4px solid #B8860B' }}
            >
              🎁 領取 5 枚金幣
            </button>
          </div>
        </div>
      )}
    </div>
  )
}


export default VideoPage
