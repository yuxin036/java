import { useState, useEffect } from 'react'

function ShopPage() {
  const [profile, setProfile] = useState(null)
  const [coins, setCoins] = useState(10)
  const [cart, setCart] = useState([])
  const [isCartOpen, setIsCartOpen] = useState(false)

  const fetchProfile = async () => {
    const userId = localStorage.getItem('userId')
    if (!userId) return

    try {
      const res = await fetch('/api/profile', {
        headers: { 'X-User-ID': userId }
      })
      if (res.ok) {
        const data = await res.json()
        setProfile(data)
        setCoins(typeof data.coins === 'number' ? data.coins : 0)
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  const items = [
    { id: 1, name: '床', type: 'bed', price: 50, image: '/assets/bed.png' },
    { id: 2, name: '沙發', type: 'safa', price: 40, image: '/assets/safa.png' },
    { id: 3, name: '櫃子', type: 'cabinet', price: 30, image: '/assets/cabinet.png' },
    { id: 4, name: '電視', type: 'tv', price: 40, image: '/assets/TV.png' },
    { id: 5, name: '貓', type: 'cat', price: 20, image: '/assets/cat.png' },
    { id: 6, name: '狗', type: 'dog', price: 20, image: '/assets/dog.png' },
    { id: 7, name: '花', type: 'flower', price: 10, image: '/assets/flower.png' },
    { id: 8, name: '體重計', type: 'scale', price: 15, image: '/assets/scale.png' },
  ]

  const addToCart = (item) => {
    setCart([...cart, { ...item, cartId: Date.now() + Math.random() }])
    alert(`${item.name} 已加入購物車！`)
  }

  const removeFromCart = (cartId) => {
    setCart(cart.filter(item => item.cartId !== cartId))
  }

  const confirmPurchase = async () => {
    const total = cart.reduce((sum, item) => sum + item.price, 0)
    if (coins >= total) {
      const newCoins = coins - total
      
      // 更新後端
      const userId = localStorage.getItem('userId')
      const updatedProfile = { ...profile, coins: newCoins }
      
      try {
        const res = await fetch('/api/profile', {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'X-User-ID': userId
          },
          body: JSON.stringify(updatedProfile),
        })

        if (res.ok) {
          const updatedUser = await res.json()
          // 紀錄購買的家具
          for (const item of cart) {
            await fetch('/api/furniture/owned', {
              method: 'POST',
              headers: { 
                'Content-Type': 'application/json',
                'X-User-ID': userId
              },
              body: JSON.stringify({
                item_id: item.id,
                name: item.name,
                image: item.image
              }),
            })
          }

          setCoins(newCoins)
          setProfile(updatedUser)
          setCart([])
          setIsCartOpen(false)
          alert('購買成功！')
        } else {
          alert('購買失敗，伺服器錯誤')
        }
      } catch (err) {
        alert('購買時發生網路錯誤')
      }
    } else {
      alert('金幣不足！')
    }
  }

  return (
    <div className="page-container shop-page">
      <div className="shop-header">
        <h1>家具商店</h1>
        <div className="shop-stats">
          <div className="coin-display">💰 金幣: {coins ?? 0}</div>
          <button className="cart-icon-btn" onClick={() => setIsCartOpen(true)}>
            🛒 <span className="cart-count">{cart.length}</span>
          </button>
        </div>
      </div>

      <div className="items-grid">
        {items.map(item => (
          <div key={item.id} className="item-card">
            <div className="item-image-container">
              <img src={item.image} alt={item.name} className="item-image" />
            </div>
            <div className="item-name">{item.name}</div>
            <div className="item-footer">
              <div className="item-price">💰 {item.price}</div>
              <button className="primary-button add-to-cart-btn" onClick={() => addToCart(item)}>
                加入購物車
              </button>
            </div>
          </div>
        ))}
      </div>

      {isCartOpen && (
        <div className="modal-overlay shop-modal">
          <div className="modal-content cart-modal">
            <h2>購物車</h2>
            <div className="cart-items-list">
              {cart.length === 0 ? (
                <p>購物車是空的</p>
              ) : (
                cart.map(item => (
                  <div key={item.cartId} className="cart-item-row">
                    <img src={item.image} alt={item.name} className="cart-item-img" />
                    <span className="cart-item-name">{item.name}</span>
                    <span className="cart-item-price">💰 {item.price}</span>
                    <button className="remove-btn" onClick={() => removeFromCart(item.cartId)}>移除</button>
                  </div>
                ))
              )}
            </div>
            
            <div className="cart-total">
              總計: 💰 {cart.reduce((sum, item) => sum + item.price, 0)}
            </div>

            <div className="modal-actions">
              <button className="secondary-button" onClick={() => setIsCartOpen(false)}>
                返回
              </button>
              <button 
                className="primary-button" 
                onClick={confirmPurchase}
                disabled={cart.length === 0}
              >
                確認購買
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ShopPage
