import json
from pathlib import Path
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from datetime import date, datetime, time
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app import auth  # where current_phone lives

# -------------------------------
# Router
# -------------------------------
router = APIRouter()

# -------------------------------
# File Path
# -------------------------------
TASKS_FILE = Path("data.json")

# -------------------------------
# Pydantic Schemas
# -------------------------------
class TaskCreate(BaseModel):
    title: str
    description: str | None = None
    task_date: date
    task_time: time | None = None

class TaskResponse(TaskCreate):
    id: int
    phone: str | None = None   # ✅ each task belongs to a phone

    class Config:
        from_attributes = True

# -------------------------------
# File Operations
# -------------------------------
def read_tasks():
    if not TASKS_FILE.exists():
        return []
    try:
        with open(TASKS_FILE, "r") as f:
            data = json.load(f)
            for task in data:
                if isinstance(task.get("task_date"), str):
                    task["task_date"] = datetime.strptime(task["task_date"], "%Y-%m-%d").date()
                if task.get("task_time") and isinstance(task["task_time"], str):
                    task["task_time"] = datetime.strptime(task["task_time"], "%H:%M").time()
            return data
    except json.JSONDecodeError:
        return []

def write_tasks(tasks):
    serializable_tasks = []
    for task in tasks:
        serializable_task = task.copy()
        if isinstance(serializable_task["task_date"], date):
            serializable_task["task_date"] = serializable_task["task_date"].isoformat()
        if serializable_task.get("task_time") and isinstance(serializable_task["task_time"], time):
            serializable_task["task_time"] = serializable_task["task_time"].strftime("%H:%M")
        serializable_tasks.append(serializable_task)

    with open(TASKS_FILE, "w") as f:
        json.dump(serializable_tasks, f, indent=4)

def get_next_id(tasks):
    return 1 if not tasks else max(task["id"] for task in tasks) + 1

# -------------------------------
# User Validation
# -------------------------------
def require_logged_in_user(db: Session):
    """Checks if current_phone is set and exists in DB."""
    if not auth.current_phone:
        raise HTTPException(status_code=401, detail="Not logged in")
    user = db.query(User).filter(User.phone == auth.current_phone).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# -------------------------------
# Helpers
# -------------------------------
def get_today_date():
    return datetime.today().strftime("%Y-%m-%d")

# -------------------------------
# Routes
# -------------------------------
@router.get("/", response_model=list[TaskResponse])
def get_all_tasks(db: Session = Depends(get_db)):
    user = require_logged_in_user(db)
    tasks = read_tasks()
    return [task for task in tasks if task.get("phone") == user.phone]

@router.get("/{task_date}", response_model=list[TaskResponse])
def get_tasks_by_date(task_date: str, db: Session = Depends(get_db)):
    user = require_logged_in_user(db)
    try:
        task_date_obj = datetime.strptime(task_date, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")

    tasks = read_tasks()
    # return all tasks for that date, ignoring phone
    return [task for task in tasks if task["task_date"] == task_date_obj and task.get("phone") == user.phone]


@router.post("/", response_model=TaskResponse)
def add_task(task: TaskCreate, db: Session = Depends(get_db)):
    user = require_logged_in_user(db)
    tasks = read_tasks()
    new_task = task.model_dump()
    new_task["id"] = get_next_id(tasks)
    new_task["phone"] = user.phone
    print(new_task["phone"])   # ✅ attach user’s phone

    tasks.append(new_task)
    write_tasks(tasks)
    return new_task

@router.delete("/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    user = require_logged_in_user(db)
    tasks = read_tasks()
    original_count = len(tasks)

    tasks = [t for t in tasks if not (t["id"] == task_id and t.get("phone") == user.phone)]

    if len(tasks) == original_count:
        raise HTTPException(status_code=404, detail="Task not found")

    write_tasks(tasks)
    return {"message": "Task deleted successfully"}