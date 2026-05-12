import streamlit as st
import pandas as pd
import numpy as np
import altair as alt
from datetime import datetime
import os

# --- 1. 頁面配置 ---
st.set_page_config(page_title="像素運動療癒空間", layout="wide")

# --- 2. 注入自定義 CSS ---
st.markdown("""
    <style>
    @import url('https://fonts.googleapis.com/css2?family=DotGothic16&family=Press+Start+2P&display=swap');
    
    html, body, [class*="css"] {
        font-family: 'DotGothic16', sans-serif;
        background-color: #F0F7FF;
    }
    
    .section-header {
        font-family: 'Press Start 2P', cursive;
        color: #1E88E5;
        text-align: center;
        margin-bottom: 20px;
        font-size: 32px;
    }

    .big-font {
        font-size: 28px !important;
        font-weight: bold;
        color: #1E88E5;
        margin-bottom: 15px;
        display: block;
    }

    label[data-testid="stWidgetLabel"] p {
        font-size: 24px !important;
        font-weight: bold;
    }

    .profile-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        border: 4px solid #1E88E5;
        padding: 30px;
        background: white;
        box-shadow: 8px 8px 0px #BBDEFB;
        max-width: 600px;
        margin: 0 auto;
    }

    .info-bar {
        width: 100%;
        background: #F9F5FF;
        border-left: 6px solid #8B5CF6;
        padding: 12px 20px;
        margin: 10px 0;
        font-size: 18px;
        color: #4A1D96;
        text-align: left;
    }

    .stDeployButton {display:none;}
    footer {visibility: hidden;}
    </style>
    """, unsafe_allow_html=True)

# --- 3. 初始化資料 (Session State) ---
if 'is_authenticated' not in st.session_state:
    st.session_state.is_authenticated = False
if 'page_view' not in st.session_state:
    st.session_state.page_view = "login"

# 模擬資料庫，儲存所有註冊的使用者 (使用通用的預設資料)
if 'users_db' not in st.session_state:
    st.session_state.users_db = {
        "ncyu_mis_2026": {
            "name": "資管運動員",
            "password": "password123",
            "height": 175.0,
            "weight": 70.0,
            "coins": 100,
            "inventory": [],
            "equipped": []
        }
    }

# 當前登入的使用者資料
if 'user' not in st.session_state:
    st.session_state.user = {
        "email": "",
        "name": "",
        "password": "",
        "height": 0.0,
        "weight": 0.0,
        "coins": 0,
        "inventory": [],
        "equipped": [],
        "is_editing": False
    }

# --- 4. 獨立功能模組 ---

def login_page():
    st.markdown('<div class="section-header">登入療癒空間</div>', unsafe_allow_html=True)
    st.markdown('<div class="profile-container">', unsafe_allow_html=True)
    
    email = st.text_input("信箱 (帳號)")
    password = st.text_input("密碼", type="password")
    
    col1, col2 = st.columns(2)
    if col1.button("✅ 登入", use_container_width=True):
        db = st.session_state.users_db
        if email in db and db[email]["password"] == password:
            st.session_state.is_authenticated = True
            st.session_state.user = db[email].copy()
            st.session_state.user["email"] = email
            st.session_state.user["is_editing"] = False
            st.rerun()
        else:
            st.error("帳號或密碼錯誤！")
            
    if col2.button("📝 前往註冊", use_container_width=True):
        st.session_state.page_view = "register"
        st.rerun()
    st.markdown('</div>', unsafe_allow_html=True)

def register_page():
    st.markdown('<div class="section-header">註冊新帳號</div>', unsafe_allow_html=True)
    st.markdown('<div class="profile-container">', unsafe_allow_html=True)
    
    new_email = st.text_input("輸入信箱")
    new_name = st.text_input("輸入使用者名稱")
    new_password = st.text_input("設定密碼 (最少八碼)", type="password")
    
    col1, col2 = st.columns(2)
    if col1.button("✅ 確認註冊", use_container_width=True):
        if len(new_password) < 8:
            st.error("密碼長度必須至少為 8 碼！")
        elif new_email in st.session_state.users_db:
            st.error("此信箱已被註冊！")
        elif not new_email or not new_name:
            st.error("請填寫所有欄位！")
        else:
            st.session_state.users_db[new_email] = {
                "name": new_name,
                "password": new_password,
                "height": 170.0, # 給定預設值
                "weight": 60.0,  # 給定預設值
                "coins": 0,
                "inventory": [],
                "equipped": []
            }
            st.success("註冊成功！請返回登入。")
            
    if col2.button("⬅️ 返回登入", use_container_width=True):
        st.session_state.page_view = "login"
        st.rerun()
    st.markdown('</div>', unsafe_allow_html=True)

def main_home_page():
    st.markdown('<div class="section-header">🏠 專屬療癒小屋</div>', unsafe_allow_html=True)
    st.markdown(f"### 💰 目前金幣：{st.session_state.user['coins']} 枚")
    
    # 顯示空間
    st.markdown('<div class="profile-container" style="max-width: 800px; min-height: 300px; display: flex; flex-direction: row; justify-content: center; align-items: center; gap: 20px; flex-wrap: wrap; background-color: #E3F2FD;">', unsafe_allow_html=True)
    
    if not st.session_state.user['equipped']:
        st.markdown("<p style='color: #1E88E5; font-size: 20px; font-weight: bold;'>空間空空如也，去商城買點東西吧！</p>", unsafe_allow_html=True)
    else:
        for item in st.session_state.user['equipped']:
            st.markdown(f"<div style='font-size: 60px; background: white; padding: 10px; border-radius: 10px; border: 2px solid #1E88E5; box-shadow: 4px 4px 0px #BBDEFB;'>{item}</div>", unsafe_allow_html=True)
            
    st.markdown('</div>', unsafe_allow_html=True)

def store_page():
    st.markdown('<div class="section-header">🛒 療癒商城</div>', unsafe_allow_html=True)
    st.markdown(f"### 💰 你的金幣：{st.session_state.user['coins']} 枚")
    
    # 商品清單定義
    items = {
        "舒適瑜珈墊": {"price": 50, "icon": "🧘"},
        "療癒健康餐": {"price": 80, "icon": "🍱"},
        "原木貓咪跳台": {"price": 150, "icon": "🐈"},
        "電競發光盆栽": {"price": 200, "icon": "🪴"}
    }
    
    st.markdown("#### 🛍️ 購買家具")
    cols = st.columns(4)
    for i, (item_name, info) in enumerate(items.items()):
        with cols[i % 4]:
            st.markdown(f"<div style='text-align:center; font-size:40px;'>{info['icon']}</div>", unsafe_allow_html=True)
            st.markdown(f"**{item_name}**")
            st.write(f"🪙 {info['price']}")
            
            # 判斷是否已購買
            if info['icon'] in st.session_state.user['inventory']:
                st.button("已擁有", key=f"buy_{item_name}", disabled=True, use_container_width=True)
            else:
                if st.button("購買", key=f"buy_{item_name}", use_container_width=True):
                    if st.session_state.user['coins'] >= info['price']:
                        st.session_state.user['coins'] -= info['price']
                        st.session_state.user['inventory'].append(info['icon'])
                        # 同步更新資料庫
                        st.session_state.users_db[st.session_state.user['email']] = st.session_state.user
                        st.toast(f"成功購買 {item_name}！")
                        st.rerun()
                    else:
                        st.error("金幣不足！快去運動吧！")
    
    st.divider()
    st.markdown("#### 🎒 我的背包 (點擊裝備/卸下，最多裝備 4 個)")
    if not st.session_state.user['inventory']:
        st.write("背包目前沒有物品。")
    else:
        inv_cols = st.columns(6)
        for i, item_icon in enumerate(st.session_state.user['inventory']):
            with inv_cols[i % 6]:
                st.markdown(f"<div style='text-align:center; font-size:40px;'>{item_icon}</div>", unsafe_allow_html=True)
                if item_icon in st.session_state.user['equipped']:
                    if st.button("卸下", key=f"eq_{item_icon}"):
                        st.session_state.user['equipped'].remove(item_icon)
                        st.session_state.users_db[st.session_state.user['email']] = st.session_state.user
                        st.rerun()
                else:
                    if st.button("裝備", key=f"eq_{item_icon}"):
                        if len(st.session_state.user['equipped']) >= 4:
                            st.warning("空間滿了！請先卸下其他物品。")
                        else:
                            st.session_state.user['equipped'].append(item_icon)
                            st.session_state.users_db[st.session_state.user['email']] = st.session_state.user
                            st.rerun()

@st.dialog("影片播放器")
def play_video(part):
    st.write(f"正在播放 **{part}** 的推薦健身影片：")
    video_urls = {
        "胸部": "https://www.youtube.com/watch?v=rT7DgCr-3pg",
        "背部": "https://www.youtube.com/watch?v=12xHxUnBEiI",
        "腿部": "https://www.youtube.com/watch?v=RjexvOAsVtI",
        "核心": "https://www.youtube.com/watch?v=dJlFmxiL11s"
    }
    url = video_urls.get(part, "https://www.youtube.com/watch?v=dQw4w9WgXcQ")
    st.video(url)
    
    st.write("")
    if st.button("✅ 我已完成本次訓練 (領取 50 金幣)", use_container_width=True):
        st.session_state.user['coins'] += 50
        st.session_state.users_db[st.session_state.user['email']] = st.session_state.user
        st.toast(f"太棒了！獲得 50 金幣！目前共有 {st.session_state.user['coins']} 枚金幣。")
        st.rerun()


# --- 5. 主程式控制邏輯 ---

if not st.session_state.is_authenticated:
    # 隱藏側邊欄
    st.markdown("""<style>[data-testid="collapsedControl"] {display: none;}</style>""", unsafe_allow_html=True)
    
    if st.session_state.page_view == "login":
        login_page()
    else:
        register_page()

else:
    # --- 登入後的畫面 (側邊欄) ---
    with st.sidebar:
        st.markdown(f"### 您好，{st.session_state.user['name']}!")
        st.markdown(f"🪙 **金幣：** {st.session_state.user['coins']}")
        st.divider()
        st.markdown("### 🎮 系統選單")
        # 移除了「疼痛修復」
        choice = st.radio("前往分頁", ["主畫面", "個人頁面", "運動紀錄", "活力健身", "商城"])
        
        st.divider()
        if st.button("🚪 登出系統", use_container_width=True):
            st.session_state.users_db[st.session_state.user['email']] = st.session_state.user
            st.session_state.is_authenticated = False
            st.rerun()

    # --- 分頁邏輯 ---
    if choice == "主畫面":
        main_home_page()

    elif choice == "商城":
        store_page()

    elif choice == "個人頁面":
        st.markdown('<div class="section-header">個人檔案</div>', unsafe_allow_html=True)
        if not st.session_state.user.get("is_editing", False):
            st.markdown('<div class="profile-container">', unsafe_allow_html=True)
            avatar_path = "assets/avatar.png"
            if os.path.exists(avatar_path):
                st.image(avatar_path, width=150)
            else:
                st.markdown("<div style='font-size: 100px;'>👤</div>", unsafe_allow_html=True)
            st.markdown(f'<div class="info-bar"><b>使用者名稱：</b> {st.session_state.user["name"]}</div>', unsafe_allow_html=True)
            st.markdown(f'<div class="info-bar"><b>註冊帳號：</b> {st.session_state.user["email"]}</div>', unsafe_allow_html=True)
            show_pw = st.checkbox("顯示密碼")
            pw_display = st.session_state.user['password'] if show_pw else "********"
            st.markdown(f'<div class="info-bar"><b>密碼：</b> {pw_display}</div>', unsafe_allow_html=True)
            if st.button("📝 編輯個人資訊"):
                st.session_state.user["is_editing"] = True
                st.rerun()
            st.markdown('</div>', unsafe_allow_html=True)
        else:
            st.markdown('<div class="profile-container">', unsafe_allow_html=True)
            st.subheader("編輯模式")
            new_name = st.text_input("修改名稱", value=st.session_state.user['name'])
            # 帳號(email)通常不建議直接修改，若要修改需處理 db key 的變更，這裡僅鎖定信箱
            st.text_input("註冊帳號 (不可修改)", value=st.session_state.user['email'], disabled=True)
            new_pw = st.text_input("修改密碼", value=st.session_state.user['password'], type="password")
            
            col_btn1, col_btn2 = st.columns(2)
            if col_btn1.button("✅ 儲存"):
                st.session_state.user.update({
                    "name": new_name, 
                    "password": new_pw, 
                    "is_editing": False
                })
                # 同步回資料庫
                st.session_state.users_db[st.session_state.user['email']] = st.session_state.user
                st.rerun()
            if col_btn2.button("❌ 取消"):
                st.session_state.user["is_editing"] = False
                st.rerun()
            st.markdown('</div>', unsafe_allow_html=True)

    elif choice == "運動紀錄":
        st.markdown('<div class="section-header">運動紀錄</div>', unsafe_allow_html=True)
        st.markdown('<div class="profile-container" style="max-width: 1000px;">', unsafe_allow_html=True)
        st.markdown("### 📍 身體數據與健康建議")
        
        col_input1, col_input2, col_btn = st.columns([2, 2, 1.5])
        h = col_input1.number_input("身高 (cm)", value=float(st.session_state.user.get("height", 170.0)), step=0.1)
        w = col_input2.number_input("體重 (kg)", value=float(st.session_state.user.get("weight", 60.0)), step=0.1)
        
        # 避免除以 0
        if h > 0:
            bmi = round(w / ((h/100)**2), 2)
        else:
            bmi = 0

        # 修改了這裡的 BMI 建議，移除了原本「疼痛修復」的相關字眼
        if bmi < 18.5:
            status = "體重過輕 (偏瘦)"
            color = "blue"
            advice = "建議增加優質蛋白質與營養攝取，搭配規律健身增強肌肉。建議多從事「活力健身」中的肌力訓練。"
        elif 18.5 <= bmi < 24:
            status = "正常範圍 (標準)"
            color = "green"
            advice = "非常棒！您的體重處於標準範圍。請繼續保持均衡飲食與規律運動，可搭配適當的拉伸放鬆身心。"
        elif 24 <= bmi < 27:
            status = "異常：過重 (超重)"
            color = "orange"
            advice = "您的體重稍高於標準，建議微調飲食並增加有氧運動量。可增加「活力健身」的頻率來消耗熱量。"
        else:
            status = "異常：肥胖"
            color = "red"
            advice = "目前體重已進入肥胖範圍，建議諮詢醫師或營養師，並以低強度的拉伸與漸進式健身開始改善。"

        with col_btn:
            st.write("") 
            st.write("")
            if st.button("計算並記錄", use_container_width=True):
                st.session_state.user["height"] = h
                st.session_state.user["weight"] = w
                st.session_state.users_db[st.session_state.user['email']] = st.session_state.user
                st.toast(f"紀錄成功！目前 BMI: {bmi} ({status})")

        st.divider()
        res_col1, res_col2 = st.columns([1, 2])
        with res_col1:
            st.metric("當前 BMI 指數", bmi)
            st.markdown(f"**健康狀態：** :{color}[{status}]")
        with res_col2:
            st.markdown(f"**💡 健康建議：**\n{advice}")
        
        st.markdown('</div>', unsafe_allow_html=True)
        st.write("") 

        selected_date = st.date_input("選擇日期", datetime.now())

        col_bar1, col_bar2 = st.columns(2)
        days = ['一', '二', '三', '四', '五', '六', '日']
        
        with col_bar1:
            st.markdown('<span class="big-font">🧘 拉伸時長 (min)</span>', unsafe_allow_html=True)
            stretch_df = pd.DataFrame({"星期": days, "分鐘": [15, 20, 10, 30, 25, 40, 20]})
            chart1 = alt.Chart(stretch_df).mark_bar(color='#4FC3F7').encode(
                x=alt.X('星期:N', sort=days, axis=alt.Axis(labelFontSize=14)),
                y=alt.Y('分鐘:Q', scale=alt.Scale(domain=[0, 45], zero=True), axis=alt.Axis(labelFontSize=14)),
            ).properties(height=300)
            st.altair_chart(chart1, use_container_width=True)

        with col_bar2:
            st.markdown('<span class="big-font">🏋️ 健身時長 (min)</span>', unsafe_allow_html=True)
            fitness_df = pd.DataFrame({"星期": days, "分鐘": [30, 45, 20, 60, 45, 90, 50]})
            chart2 = alt.Chart(fitness_df).mark_bar(color='#FF8A65').encode(
                x=alt.X('星期:N', sort=days, axis=alt.Axis(labelFontSize=14)),
                y=alt.Y('分鐘:Q', scale=alt.Scale(domain=[0, 100], zero=True), axis=alt.Axis(labelFontSize=14)),
            ).properties(height=300)
            st.altair_chart(chart2, use_container_width=True)

        st.divider()
        st.markdown('<span class="big-font">📈 每月趨勢</span>', unsafe_allow_html=True)
        dates = pd.date_range(start="2026-01-01", end="2026-12-31", freq='D')
        trend_data = pd.DataFrame({
            "日期": dates,
            "健身": np.random.randint(20, 80, size=len(dates)),
            "拉伸": np.random.randint(10, 40, size=len(dates))
        })
        trend_melted = trend_data.melt(id_vars=["日期"], var_name="運動類型", value_name="分鐘")

        line_chart = alt.Chart(trend_melted).mark_line(point=True).encode(
            x=alt.X('month(日期):T', title='月份', axis=alt.Axis(labelFontSize=16, titleFontSize=18)),
            y=alt.Y('mean(分鐘):Q', title='平均分鐘數', scale=alt.Scale(zero=True), axis=alt.Axis(labelFontSize=16, titleFontSize=18)),
            color=alt.Color('運動類型:N', scale=alt.Scale(domain=['健身', '拉伸'], range=['#0D47A1', '#4FC3F7'])),
        ).properties(height=400).configure_legend(labelFontSize=20, titleFontSize=22, symbolSize=100)

        st.altair_chart(line_chart, use_container_width=True)

    elif choice == "活力健身":
        st.markdown('<div class="section-header">活力健身</div>', unsafe_allow_html=True)
        
        st.markdown('<div class="profile-container" style="max-width: 800px;">', unsafe_allow_html=True)
        st.markdown("### 🏋️ 選擇你想鍛鍊的部位")
        st.write("點擊下方部位，即可開啟專屬的健身影片教學！完成訓練即可賺取金幣！")
        
        body_parts = ["胸部", "背部", "腿部", "核心"]
        cols = st.columns(len(body_parts))
        for i, part in enumerate(body_parts):
            if cols[i].button(f"💪 {part}", use_container_width=True):
                play_video(part)
        st.markdown('</div>', unsafe_allow_html=True)