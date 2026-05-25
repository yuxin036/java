from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(80), nullable=False)
    account = Column(String(80), unique=True, nullable=False)
    password = Column(String(128), nullable=False)
    gender = Column(String(10), nullable=True)
    height = Column(Float, default=170.0)
    weight = Column(Float, default=65.0)
    coins = Column(Integer, default=10)

    records = relationship("ExerciseRecord", back_populates="user", cascade="all, delete-orphan")
    owned_furniture = relationship("OwnedFurniture", back_populates="user", cascade="all, delete-orphan")
    placed_furniture = relationship("PlacedFurniture", back_populates="user", cascade="all, delete-orphan")


class OwnedFurniture(Base):
    __tablename__ = "owned_furniture"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    item_id = Column(Integer, nullable=False)
    name = Column(String(80), nullable=False)
    image = Column(String(255), nullable=False)

    user = relationship("User", back_populates="owned_furniture")


class PlacedFurniture(Base):
    __tablename__ = "placed_furniture"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    item_id = Column(Integer, nullable=False)
    name = Column(String(80), nullable=False)
    image = Column(String(255), nullable=False)
    x = Column(Float, default=0.5) # 百分比位置
    y = Column(Float, default=0.5)
    width = Column(Float, default=150) # 寬度 (px)
    height = Column(Float, default=150)

    user = relationship("User", back_populates="placed_furniture")


class ExerciseRecord(Base):
    __tablename__ = "exercise_records"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(Date, nullable=False)
    exercise_type = Column(String(30), nullable=False)
    minutes = Column(Integer, nullable=False)

    user = relationship("User", back_populates="records")


class UserDailyQuest(Base):
    __tablename__ = "user_daily_quests"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    quest_id = Column(String(50), nullable=False)  # e.g., "stretch_10_min", "check_bmi"
    date = Column(Date, nullable=False)
    completed = Column(Integer, default=0) # 0 for not completed, 1 for completed


class WaterIntake(Base):
    __tablename__ = "water_intake"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(Date, nullable=False)
    cups = Column(Integer, default=0)
