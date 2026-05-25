from collections import defaultdict
from datetime import date, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func
from . import models, schemas


def get_user(db: Session, user_id: int):
    return db.query(models.User).filter(models.User.id == user_id).first()


def get_user_by_account(db: Session, account: str):
    return db.query(models.User).filter(models.User.account == account).first()


def get_user_by_name(db: Session, name: str):
    return db.query(models.User).filter(models.User.name == name).first()


def create_user(db: Session, user_in: schemas.UserCreate):
    db_user = models.User(
        name=user_in.name,
        account=user_in.account,
        password=user_in.password,
        gender=user_in.gender,
        height=user_in.height,
        weight=user_in.weight,
        coins=user_in.coins,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


def create_default_user(db: Session):
    default_user = models.User(
        name="資管運動員",
        account="ncyu_mis_2026",
        password="password123",
        gender="男",
        height=175.0,
        weight=70.0,
        coins=10,
    )
    db.add(default_user)
    db.commit()
    db.refresh(default_user)
    return default_user


def update_user_profile(db: Session, user: models.User, profile: schemas.UserProfile):
    user.name = profile.name
    user.account = profile.account
    user.password = profile.password
    user.gender = profile.gender
    user.height = profile.height
    user.weight = profile.weight
    user.coins = profile.coins
    db.commit()
    db.refresh(user)
    return user


def get_records(db: Session, user_id: int = 1):
    return (
        db.query(models.ExerciseRecord)
        .filter(models.ExerciseRecord.user_id == user_id)
        .order_by(models.ExerciseRecord.date.desc())
        .all()
    )


def create_record(db: Session, user_id: int, record_in: schemas.ExerciseRecordCreate):
    record = models.ExerciseRecord(
        user_id=user_id,
        date=record_in.date,
        exercise_type=record_in.exercise_type,
        minutes=record_in.minutes,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


def get_monthly_trends(db: Session, user_id: int = 1):
    # 根據資料庫類型使用不同的月份提取函數
    if db.bind.dialect.name == "sqlite":
        month_func = func.strftime("%m", models.ExerciseRecord.date)
    else:
        month_func = func.extract("month", models.ExerciseRecord.date)

    results = (
        db.query(
            month_func.label("month"),
            models.ExerciseRecord.exercise_type,
            func.avg(models.ExerciseRecord.minutes).label("average_minutes"),
        )
        .filter(models.ExerciseRecord.user_id == user_id)
        .group_by(month_func, models.ExerciseRecord.exercise_type)
        .order_by(month_func)
        .all()
    )

    return [
        schemas.TrendItem(
            month=int(row.month),
            exercise_type=row.exercise_type,
            average_minutes=round(row.average_minutes, 2),
        )
        for row in results
    ]


def get_owned_furniture(db: Session, user_id: int):
    return db.query(models.OwnedFurniture).filter(models.OwnedFurniture.user_id == user_id).all()


def add_owned_furniture(db: Session, user_id: int, item: schemas.OwnedFurnitureCreate):
    db_item = models.OwnedFurniture(
        user_id=user_id,
        item_id=item.item_id,
        name=item.name,
        image=item.image
    )
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item


def get_placed_furniture(db: Session, user_id: int):
    return db.query(models.PlacedFurniture).filter(models.PlacedFurniture.user_id == user_id).all()


def update_placed_furniture(db: Session, user_id: int, items: list[schemas.PlacedFurnitureCreate]):
    # 先刪除舊的，再新增新的 (簡單實作)
    db.query(models.PlacedFurniture).filter(models.PlacedFurniture.user_id == user_id).delete()
    for item in items:
        db_item = models.PlacedFurniture(
            user_id=user_id,
            item_id=item.item_id,
            name=item.name,
            image=item.image,
            x=item.x,
            y=item.y,
            width=item.width,
            height=item.height
        )
        db.add(db_item)
    db.commit()
    return get_placed_furniture(db, user_id)


def get_daily_quests(db: Session, user_id: int):
    today = date.today()
    
    # 擴展任務池
    quest_pool = [
        {"quest_id": "stretch_10_min", "title": "今日拉伸", "description": "今天完成 10 分鐘伸展", "reward": 2},
        {"quest_id": "check_bmi", "title": "健康關注", "description": "查看 BMI 建議", "reward": 2},
        {"quest_id": "fitness_5_min", "title": "快速健身", "description": "完成 5 分鐘健身訓練", "reward": 2},
        {"quest_id": "yoga_basic", "title": "基礎瑜伽", "description": "嘗試 1 招基礎瑜伽動作", "reward": 2},
        {"quest_id": "water_goal", "title": "飲水達人", "description": "今日飲水量達到 2000cc", "reward": 2},
        {"quest_id": "shop_visit", "title": "逛逛商店", "description": "去商店看看有什麼新家具", "reward": 2},
        {"quest_id": "profile_update", "title": "更新資料", "description": "更新一次您的體重數據", "reward": 2},
        {"quest_id": "situp_20", "title": "核心訓練", "description": "完成 20 個仰臥起坐", "reward": 2},
        {"quest_id": "squat_20", "title": "下肢訓練", "description": "完成 20 個深蹲", "reward": 2},
        {"quest_id": "meditation", "title": "靜心冥想", "description": "進行 3 分鐘深呼吸冥想", "reward": 2},
    ]
    
    # 使用日期和 user_id 作為種子，確保每天任務不同但對該使用者當天固定
    import random
    seed_str = f"{today.isoformat()}_{user_id}"
    random.seed(seed_str)
    
    # 每天隨機選出 1 個任務
    daily_selection = random.sample(quest_pool, 1)
    
    # 重置種子避免影響後續 random 調用
    random.seed()
    
    # Get completion status from DB
    completions = db.query(models.UserDailyQuest).filter(
        models.UserDailyQuest.user_id == user_id,
        models.UserDailyQuest.date == today
    ).all()
    
    completion_map = {c.quest_id: c.completed for c in completions}
    
    result = []
    for q in daily_selection:
        result.append(schemas.DailyQuest(
            **q,
            completed=bool(completion_map.get(q["quest_id"], 0))
        ))
    return result


def complete_quest(db: Session, user_id: int, quest_id: str):
    today = date.today()
    
    # Check if already completed
    existing = db.query(models.UserDailyQuest).filter(
        models.UserDailyQuest.user_id == user_id,
        models.UserDailyQuest.quest_id == quest_id,
        models.UserDailyQuest.date == today
    ).first()
    
    if existing and existing.completed:
        return None
    
    if not existing:
        existing = models.UserDailyQuest(
            user_id=user_id,
            quest_id=quest_id,
            date=today,
            completed=1
        )
        db.add(existing)
    else:
        existing.completed = 1
    
    db.commit()
    db.refresh(user)
    return user


def get_water_intake(db: Session, user_id: int, target_date: date):
    return db.query(models.WaterIntake).filter(
        models.WaterIntake.user_id == user_id,
        models.WaterIntake.date == target_date
    ).first()


def update_water_intake(db: Session, user_id: int, target_date: date, cups: int):
    db_water = get_water_intake(db, user_id, target_date)
    if not db_water:
        db_water = models.WaterIntake(user_id=user_id, date=target_date, cups=cups)
        db.add(db_water)
    else:
        db_water.cups = cups
    db.commit()
    db.refresh(db_water)
    return db_water


def check_water_reward_status(db: Session, user_id: int):
    today = date.today()
    # 檢查過去 7 天（含今天）是否有喝水紀錄 (cups > 0)
    consecutive_days = 0
    for i in range(7):
        target_date = today - timedelta(days=i)
        record = get_water_intake(db, user_id, target_date)
        if record and record.cups > 0:
            consecutive_days += 1
        else:
            break
            
    # 檢查是否領過本週獎勵（簡單邏輯：用 UserDailyQuest 紀錄，quest_id 為 "weekly_water_reward_YYYY_WW"）
    year_week = today.strftime("%Y_%U")
    reward_quest_id = f"weekly_water_reward_{year_week}"
    
    existing_reward = db.query(models.UserDailyQuest).filter(
        models.UserDailyQuest.user_id == user_id,
        models.UserDailyQuest.quest_id == reward_quest_id
    ).first()
    
    return {
        "can_claim": consecutive_days >= 7 and not existing_reward,
        "consecutive_days": consecutive_days,
        "already_claimed": bool(existing_reward)
    }


def claim_water_reward(db: Session, user_id: int):
    status = check_water_reward_status(db, user_id)
    if not status["can_claim"]:
        return None
        
    today = date.today()
    year_week = today.strftime("%Y_%U")
    reward_quest_id = f"weekly_water_reward_{year_week}"
    
    new_reward = models.UserDailyQuest(
        user_id=user_id,
        quest_id=reward_quest_id,
        date=today,
        completed=1
    )
    db.add(new_reward)
    
    user = get_user(db, user_id)
    user.coins += 5
    
    db.commit()
    db.refresh(user)
    return user
