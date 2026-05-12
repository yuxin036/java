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
if 'user' not in st.session_state:
    st.session_state.user = {
        "name": "資管運動員",
        "account": "ncyu_mis_2026",
        "password": "password123",
        "height": 175.0,
        "weight": 70.0,
        "is_editing": False
    }

# --- 4. 側邊欄 ---
with st.sidebar:
    st.markdown("### 🎮 運動選單")
    choice = st.radio("前往分頁", ["個人頁面", "運動紀錄", "活力健身"])

# --- 5. 分頁邏輯 ---

@st.dialog("影片播放器")
def play_video(part):
    st.write(f"正在播放 **{part}** 的推薦健身影片：")
    # 以下為示範用的 YouTube 影片連結，你可以自行替換為你們找到的最佳影片
    video_urls = {
        "胸部": "https://www.youtube.com/watch?v=rT7DgCr-3pg",
        "背部": "https://www.youtube.com/watch?v=12xHxUnBEiI",
        "腿部": "https://www.youtube.com/watch?v=RjexvOAsVtI",
        "核心": "https://www.youtube.com/watch?v=dJlFmxiL11s"
    }
    url = video_urls.get(part, "https://www.youtube.com/watch?v=dQw4w9WgXcQ")
    st.video(url)

if choice == "個人頁面":
    st.markdown('<div class="section-header">個人檔案</div>', unsafe_allow_html=True)
    # (個人頁面邏輯保持不變...)
    if not st.session_state.user["is_editing"]:
        st.markdown('<div class="profile-container">', unsafe_allow_html=True)
        avatar_path = "assets/avatar.png"
        if os.path.exists(avatar_path):
            st.image(avatar_path, width=150)
        else:
            st.markdown("<div style='font-size: 100px;'>👤</div>", unsafe_allow_html=True)
        st.markdown(f'<div class="info-bar"><b>使用者名稱：</b> {st.session_state.user["name"]}</div>', unsafe_allow_html=True)
        st.markdown(f'<div class="info-bar"><b>註冊帳號：</b> {st.session_state.user["account"]}</div>', unsafe_allow_html=True)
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
        new_acc = st.text_input("修改帳號", value=st.session_state.user['account'])
        new_pw = st.text_input("修改密碼", value=st.session_state.user['password'], type="password")
        col_btn1, col_btn2 = st.columns(2)
        if col_btn1.button("✅ 儲存"):
            st.session_state.user.update({"name": new_name, "account": new_acc, "password": new_pw, "is_editing": False})
            st.rerun()
        if col_btn2.button("❌ 取消"):
            st.session_state.user["is_editing"] = False
            st.rerun()
        st.markdown('</div>', unsafe_allow_html=True)

elif choice == "運動紀錄":
    st.markdown('<div class="section-header">運動紀錄</div>', unsafe_allow_html=True)

    # 身體數據區塊
    st.markdown('<div class="profile-container" style="max-width: 1000px;">', unsafe_allow_html=True)
    st.markdown("### 📍 身體數據與健康建議")
    
    col_input1, col_input2, col_btn = st.columns([2, 2, 1.5])
    h = col_input1.number_input("身高 (cm)", value=st.session_state.user["height"], step=0.1)
    w = col_input2.number_input("體重 (kg)", value=st.session_state.user["weight"], step=0.1)
    
    # 計算 BMI
    bmi = round(w / ((h/100)**2), 2)
    
    # 判定狀態與建議
    if bmi < 18.5:
        status = "體重過輕 (偏瘦)"
        color = "blue"
        advice = "建議增加優質蛋白質與營養攝取，搭配規律健身增強肌肉。建議多從事「活力健身」中的肌力訓練。"
    elif 18.5 <= bmi < 24:
        status = "正常範圍 (標準)"
        color = "green"
        advice = "非常棒！您的體重處於標準範圍。請繼續保持均衡飲食與規律運動，可搭配「疼痛修復」放鬆身心。"
    elif 24 <= bmi < 27:
        status = "異常：過重 (超重)"
        color = "orange"
        advice = "您的體重稍高於標準，建議微調飲食並增加有氧運動量。可增加「活力健身」的頻率來消耗熱量。"
    else:
        status = "異常：肥胖"
        color = "red"
        advice = "目前體重已進入肥胖範圍，建議諮詢醫師或營養師，並以低強度的「疼痛修復」拉伸與漸進式健身開始改善。"

    with col_btn:
        st.write("") # 間隔
        st.write("")
        if st.button("計算並記錄", use_container_width=True):
            st.session_state.user["height"] = h
            st.session_state.user["weight"] = w
            st.toast(f"紀錄成功！目前 BMI: {bmi} ({status})")

    # 顯示結果與建議
    st.divider()
    res_col1, res_col2 = st.columns([1, 2])
    with res_col1:
        st.metric("當前 BMI 指數", bmi)
        st.markdown(f"**健康狀態：** :{color}[{status}]")
    with res_col2:
        st.markdown(f"**💡 健康建議：**\n{advice}")
    
    st.markdown('</div>', unsafe_allow_html=True)

    st.write("") 

    # 選擇日期
    selected_date = st.date_input("選擇日期", datetime.now())

    # 長條圖區塊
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

    # 每月趨勢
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
    st.write("點擊下方部位，即可開啟專屬的健身影片教學！")
    
    body_parts = ["胸部", "背部", "腿部", "核心"]
    cols = st.columns(len(body_parts))
    for i, part in enumerate(body_parts):
        if cols[i].button(f"💪 {part}", use_container_width=True):
            play_video(part)
    st.markdown('</div>', unsafe_allow_html=True)