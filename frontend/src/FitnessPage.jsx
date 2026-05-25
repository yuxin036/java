import { useEffect, useState } from 'react'

import { useNavigate } from 'react-router-dom'

function FitnessPage() {
  const [gender, setGender] = useState('')
  const [selectedExercise, setSelectedExercise] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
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
    fetchProfile()
  }, [])

  // 運動資料映射
  const exerciseData = {
    '男': {
      'arm': { name: '舉啞鈴', image: '/assets/b1.png', video: 'b1.mp4' },
      'abdomen': { name: '仰臥起坐', image: '/assets/b2.png', video: 'b2.mp4' },
      'thigh': { name: '深蹲', image: '/assets/b3.png', video: 'b3.mp4' }
    },
    '女': {
      'arm': { name: '舉啞鈴', image: '/assets/g1.png', video: 'g1.mp4' },
      'abdomen': { name: '仰臥起坐', image: '/assets/g2.png', video: 'g2.mp4' },
      'thigh': { name: '深蹲', image: '/assets/g3.png', video: 'g3.mp4' }
    }
  }

  const handleDotClick = (part) => {
    const data = exerciseData[gender] || exerciseData['女']
    setSelectedExercise(data[part])
  }

  const handleCardClick = () => {
    if (selectedExercise && selectedExercise.video) {
      navigate(`/exercise-video/${selectedExercise.video}`, {
        state: { 
          exerciseName: selectedExercise.name,
          type: '健身'
        }
      })
    }
  }

  // 背景使用 g.png，人物根據性別切換
  const backgroundImage = '/assets/g.png'
  const peopleImage = gender === '男' ? '/assets/people2.png' : '/assets/people.png'

  return (
    <div className="page-container fitness-page">
      <div className="home-image-container">
        <img src={backgroundImage} alt="Fitness Background" className="home-design-image" />
        <div className="people-container">
          <div className={`character-wrapper ${gender === '男' ? 'male' : 'female'}`}>
            <img src={peopleImage} alt="People" className="people-image" />

            {/* 標註點點擊事件 */}
            <div className="red-dot dot-arm-l" title="左手臂" onClick={() => handleDotClick('arm')}></div>
            <div className="red-dot dot-arm-r" title="右手臂" onClick={() => handleDotClick('arm')}></div>
            <div className="red-dot dot-abdomen" title="肚子" onClick={() => handleDotClick('abdomen')}></div>
            <div className="red-dot dot-thigh-l" title="左大腿" onClick={() => handleDotClick('thigh')}></div>
            <div className="red-dot dot-thigh-r" title="右大腿" onClick={() => handleDotClick('thigh')}></div>
          </div>
        </div>
      </div>

      {/* 懸浮視窗 (Modal) */}
      {selectedExercise && (
        <div className="modal-overlay">
          <div 
            className="exercise-card" 
            onClick={handleCardClick}
            style={{ cursor: selectedExercise.video ? 'pointer' : 'default' }}
          >
            <img src={selectedExercise.image} alt={selectedExercise.name} className="exercise-image" />
            <div className="exercise-name">{selectedExercise.name}</div>
            {selectedExercise.video && <div style={{ fontSize: '0.9rem', color: 'var(--primary)', marginBottom: '10px' }}>(點擊圖片開始訓練)</div>}
            <button 
              className="primary-button return-button" 
              onClick={(e) => {
                e.stopPropagation(); // 防止觸發 handleCardClick
                setSelectedExercise(null);
              }}
            >
              返回
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default FitnessPage