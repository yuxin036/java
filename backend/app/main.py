from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from . import models, schemas, crud
from .database import engine, get_db, SessionLocal
import traceback
from datetime import datetime
from typing import Optional

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="像素運動療癒空間 API")

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal Server Error: {str(exc)}", "traceback": traceback.format_exc()},
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
    db = SessionLocal()
    try:
        # 檢查是否有預設用戶，如果沒有則不一定要建立，但為了開發方便可以保留
        pass
    finally:
        db.close()


@app.post("/api/register", response_model=schemas.UserProfile)
def register(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = crud.get_user_by_account(db, user_in.account)
    if db_user:
        raise HTTPException(status_code=400, detail="該帳號已註冊過")
    return crud.create_user(db, user_in)


@app.post("/api/login", response_model=schemas.UserProfile)
def login(login_data: schemas.UserLogin, db: Session = Depends(get_db)):
    # 嘗試用帳號或名稱登入
    user = crud.get_user_by_account(db, login_data.account_or_name)
    if not user:
        user = crud.get_user_by_name(db, login_data.account_or_name)

    if not user or user.password != login_data.password:
        raise HTTPException(status_code=400, detail="帳號或密碼錯誤")

    return user


@app.get("/api/profile", response_model=schemas.UserProfile)
def read_profile(request: Request, db: Session = Depends(get_db)):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        raise HTTPException(status_code=401, detail="Not logged in")
    user = crud.get_user(db, int(user_id))
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@app.put("/api/profile", response_model=schemas.UserProfile)
def update_profile(request: Request, profile: schemas.UserProfile, db: Session = Depends(get_db)):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        raise HTTPException(status_code=401, detail="Not logged in")
    user = crud.get_user(db, int(user_id))
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return crud.update_user_profile(db, user, profile)


@app.get("/api/bmi")
def calculate_bmi(height: float, weight: float):
    if height <= 0:
        raise HTTPException(status_code=400, detail="Height must be positive")
    bmi = round(weight / ((height / 100) ** 2), 2)
    return {"height": height, "weight": weight, "bmi": bmi}


@app.get("/api/records", response_model=list[schemas.ExerciseRecord])
def list_records(request: Request, db: Session = Depends(get_db)):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        return []
    return crud.get_records(db, int(user_id))


@app.post("/api/records", response_model=schemas.ExerciseRecord)
def add_record(request: Request, record: schemas.ExerciseRecordCreate, db: Session = Depends(get_db)):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        raise HTTPException(status_code=401, detail="Not logged in")
    user = crud.get_user(db, int(user_id))
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return crud.create_record(db, user.id, record)


@app.get("/api/trends", response_model=list[schemas.TrendItem])
def monthly_trends(request: Request, db: Session = Depends(get_db)):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        return []
    return crud.get_monthly_trends(db, int(user_id))


@app.get("/api/furniture/owned", response_model=list[schemas.OwnedFurniture])
def list_owned_furniture(request: Request, db: Session = Depends(get_db)):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        return []
    return crud.get_owned_furniture(db, int(user_id))


@app.post("/api/furniture/owned", response_model=schemas.OwnedFurniture)
def buy_furniture(request: Request, item: schemas.OwnedFurnitureCreate, db: Session = Depends(get_db)):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        raise HTTPException(status_code=401, detail="Not logged in")
    return crud.add_owned_furniture(db, int(user_id), item)


@app.get("/api/furniture/placed", response_model=list[schemas.PlacedFurniture])
def list_placed_furniture(request: Request, db: Session = Depends(get_db)):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        return []
    return crud.get_placed_furniture(db, int(user_id))


@app.put("/api/furniture/placed", response_model=list[schemas.PlacedFurniture])
def save_placed_furniture(request: Request, items: list[schemas.PlacedFurnitureCreate], db: Session = Depends(get_db)):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        raise HTTPException(status_code=401, detail="Not logged in")
    return crud.update_placed_furniture(db, int(user_id), items)


@app.get("/api/quests", response_model=list[schemas.DailyQuest])
def list_quests(request: Request, db: Session = Depends(get_db)):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        return []
    return crud.get_daily_quests(db, int(user_id))


@app.post("/api/quests/complete", response_model=schemas.UserProfile)
def complete_quest(request: Request, quest: schemas.QuestComplete, db: Session = Depends(get_db)):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        raise HTTPException(status_code=401, detail="Not logged in")
    user = crud.complete_quest(db, int(user_id), quest.quest_id)
    if not user:
        raise HTTPException(status_code=400, detail="Quest already completed today")
    return user


@app.get("/api/water", response_model=schemas.WaterIntake)
def get_water(request: Request, date: Optional[str] = None, db: Session = Depends(get_db)):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        raise HTTPException(status_code=401, detail="Not logged in")

    target_date = datetime.strptime(date, "%Y-%m-%d").date() if date else datetime.now().date()
    db_water = crud.get_water_intake(db, int(user_id), target_date)
    if not db_water:
        return {"date": target_date, "cups": 0}
    return db_water


@app.post("/api/water", response_model=schemas.WaterIntake)
def update_water(request: Request, water_in: schemas.WaterIntake, db: Session = Depends(get_db)):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        raise HTTPException(status_code=401, detail="Not logged in")
    return crud.update_water_intake(db, int(user_id), water_in.date, water_in.cups)


@app.get("/api/water/reward-status", response_model=schemas.WaterRewardStatus)
def water_reward_status(request: Request, db: Session = Depends(get_db)):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        raise HTTPException(status_code=401, detail="Not logged in")
    return crud.check_water_reward_status(db, int(user_id))


@app.post("/api/water/claim-reward", response_model=schemas.UserProfile)
def claim_water_reward(request: Request, db: Session = Depends(get_db)):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        raise HTTPException(status_code=401, detail="Not logged in")
    user = crud.claim_water_reward(db, int(user_id))
    if not user:
        raise HTTPException(status_code=400, detail="Reward not available or already claimed")
    return user