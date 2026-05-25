import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

function StretchPage() {
  const [gender, setGender] = useState('')
  const [selectedPart, setSelectedPart] = useState(null)
  const [exerciseIndex, setExerciseIndex] = useState(0)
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
      'arm': [
        { name: '肱三頭肌伸展', image: '/assets/b4.png', video: 'b4.mp4' },
        { name: '肱二頭肌伸展', image: '/assets/b7.png', video: 'b7.mp4' }
      ],
      'abdomen': [
        { name: '眼鏡蛇式', image: '/assets/b6.png', video: 'b6.mp4' },
        { name: '側彎伸展', image: '/assets/b9.png', video: 'b9.mp4' }
      ],
      'thigh': [
        { name: '大腿內側伸展', image: '/assets/b5.png', video: 'b5.mp4' },
        { name: '鴿子式/坐姿拉伸', image: '/assets/b8.png', video: 'b8.mp4' }
      ]
    },
    '女': {
      'arm': [
        { name: '肱三頭肌伸展', image: '/assets/g4.png', video: 'g4.mp4' },
        { name: '肱二頭肌伸展', image: '/assets/g7.png', video: 'g7.mp4' }
      ],
      'abdomen': [
        { name: '眼鏡蛇式', image: '/assets/g6.png', video: 'g6.mp4' },
        { name: '側彎伸展', image: '/assets/g9.png', video: 'g9.mp4' }
      ],
      'thigh': [
        { name: '大腿內側伸展', image: '/assets/g5.png', video: 'g5.mp4' },
        { name: '鴿子式/坐姿拉伸', image: '/assets/g8.png', video: 'g8.mp4' }
      ]
    }
  }

  const handleDotClick = (part) => {
    setSelectedPart(part)
    setExerciseIndex(0)
  }

  const handlePrev = (e) => {
    e.stopPropagation()
    const partData = (exerciseData[gender] || exerciseData['女'])[selectedPart]
    setExerciseIndex((prev) => (prev === 0 ? partData.length - 1 : prev - 1))
  }

  const handleNext = (e) => {
    e.stopPropagation()
    const partData = (exerciseData[gender] || exerciseData['女'])[selectedPart]
    setExerciseIndex((prev) => (prev === partData.length - 1 ? 0 : prev + 1))
  }

  const getCurrentExercise = () => {
    if (!selectedPart) return null
    const data = exerciseData[gender] || exerciseData['女']
    return data[selectedPart][exerciseIndex]
  }

  const handleCardClick = () => {
    const exercise = getCurrentExercise()
    if (exercise && exercise.video) {
      navigate(`/exercise-video/${exercise.video}`, {
        state: { 
          exerciseName: exercise.name,
          type: '拉伸'
        }
      })
    }
  }

  // 背景使用 y.png，人物根據性別切換
  const backgroundImage = '/assets/y.png'
  const peopleImage = gender === '男' ? '/assets/people2.png' : '/assets/people.png'

  const selectedExercise = getCurrentExercise()

  return (
    <div className="page-container stretch-page">
      <div className="home-image-container">
        <img src={backgroundImage} alt="Stretch Background" className="home-design-image" />
        <div className="people-container">
          <div className={`character-wrapper ${gender === '男' ? 'male' : 'female'}`}>
            <img src={peopleImage} alt="People" className="people-image" />

            {/* 標註點點擊事件 */}
            <div className="red-dot dot-arm-l" title="手部" onClick={() => handleDotClick('arm')}></div>
            <div className="red-dot dot-arm-r" title="手部" onClick={() => handleDotClick('arm')}></div>
            <div className="red-dot dot-abdomen" title="腹部" onClick={() => handleDotClick('abdomen')}></div>
            <div className="red-dot dot-thigh-l" title="腿部" onClick={() => handleDotClick('thigh')}></div>
            <div className="red-dot dot-thigh-r" title="腿部" onClick={() => handleDotClick('thigh')}></div>
          </div>
        </div>
      </div>

      {/* 懸浮視窗 (Modal) */}
      {selectedPart && selectedExercise && (
        <div className="modal-overlay" onClick={() => setSelectedPart(null)}>
          <div 
            className="exercise-card carousel-card" 
            onClick={(e) => e.stopPropagation()}
          >
            <div className="carousel-container">
              <button className="carousel-btn prev" onClick={handlePrev}>&lt;</button>
              
              <div className="exercise-content" onClick={handleCardClick} style={{ cursor: selectedExercise.video ? 'pointer' : 'default' }}>
                <img src={selectedExercise.image} alt={selectedExercise.name} className="exercise-image" />
                <div className="exercise-name">{selectedExercise.name}</div>
                {selectedExercise.video && <div style={{ fontSize: '0.9rem', color: 'var(--primary)', marginBottom: '10px' }}>(點擊圖片開始訓練)</div>}
              </div>

              <button className="carousel-btn next" onClick={handleNext}>&gt;</button>
            </div>

            <button 
              className="primary-button return-button" 
              onClick={() => setSelectedPart(null)}
            >
              返回
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default StretchPage
