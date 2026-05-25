from datetime import date
from pydantic import BaseModel, EmailStr, Field
from typing import Optional


class UserBase(BaseModel):
    name: str
    account: str
    gender: Optional[str] = "女"
    height: float = 170.0
    weight: float = 65.0
    coins: int = 10


class UserCreate(UserBase):
    password: str


class UserLogin(BaseModel):
    account_or_name: str
    password: str


class UserProfile(UserBase):
    id: int
    password: str

    class Config:
        from_attributes = True


class ExerciseRecordBase(BaseModel):
    date: date
    exercise_type: str
    minutes: int


class ExerciseRecordCreate(ExerciseRecordBase):
    pass


class ExerciseRecord(ExerciseRecordBase):
    id: int

    class Config:
        from_attributes = True


class TrendItem(BaseModel):
    month: int
    exercise_type: str
    average_minutes: float

    class Config:
        from_attributes = True


class OwnedFurnitureBase(BaseModel):
    item_id: int
    name: str
    image: str


class OwnedFurnitureCreate(OwnedFurnitureBase):
    pass


class OwnedFurniture(OwnedFurnitureBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True


class PlacedFurnitureBase(BaseModel):
    item_id: int
    name: str
    image: str
    x: float
    y: float
    width: float
    height: float


class PlacedFurnitureCreate(PlacedFurnitureBase):
    pass


class PlacedFurniture(PlacedFurnitureBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True


class DailyQuest(BaseModel):
    quest_id: str
    title: str
    description: str
    reward: int
    completed: bool


class QuestComplete(BaseModel):
    quest_id: str


class WaterIntake(BaseModel):
    date: date
    cups: int

    class Config:
        from_attributes = True


class WaterRewardStatus(BaseModel):
    can_claim: bool
    consecutive_days: int
    already_claimed: bool
