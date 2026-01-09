# create_db.py
from app.database import Base, engine
from app.models import User  # import all your models

Base.metadata.create_all(bind=engine)

print("Database tables created successfully!")
