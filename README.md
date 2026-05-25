# 像素運動療癒空間

一個使用 Streamlit 建置的個人運動健康儀表板，提供：

- 個人資訊檢視與編輯
- BMI 計算與健康建議
- 每週伸展與健身時間圖表
- 每月運動趨勢視覺化

專案位於 `java/app.py`。

---

## 功能說明

### 個人資料頁面 (/)
- 顯示與編輯使用者名稱、帳號、密碼
- 身高體重輸入與 BMI 自動計算
- 即時健康狀態建議

### 運動紀錄頁面 (/records)
- 新增運動記錄（日期、類型、時長）
- 檢視歷史運動記錄
- 支援健身、拉伸、瑜伽等多種運動類型

---

## 環境需求

- Python 3.10+
- 建議建立虛擬環境（例如 `venv` 或 `conda`）

---

## 安裝與啟動

1. 進入專案目錄：

```powershell
cd C:\Users\user\Desktop\sport
```

2. 建立並啟用虛擬環境：

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

3. 安裝依賴：

```powershell
pip install -r requirements.txt
```

4. 啟動應用程式：

```powershell
python .\java\app.py
```

或使用 Streamlit 啟動：

```powershell
streamlit run .\java\app.py
```

---

## 檔案結構

```text
sport/
├── README.md
├── requirements.txt
└── java/
    ├── app.py
    ├── assets/
    │   └── avatar.png (可選)
    └── __pycache__/
```

---

## 注意事項

- `java/app.py` 使用 `numpy` 生成隨機運動趨勢資料，重新整理頁面會重新產生新值。
- 若希望自訂頭像，請將圖片命名為 `avatar.png` 放入 `java/assets/`。
- 若要將資料持久化，請自行新增檔案儲存或資料庫整合。

---

## 其他建議

- 可加入資料上傳功能，保存歷史運動紀錄。
- 可增加更多運動類型與進階分析圖表。
- 若要部署到公開網站，可使用 Streamlit Community Cloud、Heroku 或其他雲端平台。
