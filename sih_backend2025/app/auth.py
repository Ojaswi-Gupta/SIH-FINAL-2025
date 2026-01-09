from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from app.schemas import UserCreate, UserLogin, UserResponse, OnboardingUpdate
from app.models import User
from app.utils import hash_password, verify_password
from app.database import get_db
from app import models, schemas


router = APIRouter()

# 👉 store current logged-in user phone (temporary, resets if server restarts)
current_phone: str | None = None


@router.post("/signup", response_model=UserResponse)
def signup(user: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.phone == user.phone).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Phone already registered")
    hashed_pwd = hash_password(user.password)
    db_user = User(name=user.name, phone=user.phone, hashed_password=hashed_pwd)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


@router.post("/login", response_model=UserResponse)
def login(user: UserLogin, db: Session = Depends(get_db)):
    global current_phone
    db_user = db.query(User).filter(User.phone == user.phone).first()
    if not db_user or not verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid phone or password")
    # 👉 remember who logged in last
    current_phone = db_user.phone
    return db_user




@router.get("/me")
def get_current_user(db: Session = Depends(get_db)):
    if not current_phone:
        raise HTTPException(status_code=401, detail="No user is logged in")
    user = db.query(models.User).filter(models.User.phone == current_phone).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "name": user.name,
        "land_size": user.land_size,
        "irrigation": user.irrigation,
        "soil_type": user.soil_type,
        "location": user.location,
    }



@router.post("/onboarding")
def update_onboarding(data: OnboardingUpdate, db: Session = Depends(get_db)):
    global current_phone
    if not current_phone:
        raise HTTPException(status_code=401, detail="Not logged in")

    user = db.query(User).filter(User.phone == current_phone).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Update fields
    user.land_size = data.land_size
    user.irrigation = data.irrigation
    user.soil_type = data.soil_type
    user.location = data.location

    db.commit()
    db.refresh(user)

    return {
        "message": "Onboarding updated successfully",
        "user": {
            "name": user.name,
            "land_size": user.land_size,
            "irrigation": user.irrigation,
            "soil_type": user.soil_type,
            "location": user.location,
        },
    }