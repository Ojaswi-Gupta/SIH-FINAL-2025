from sqlalchemy import Column, String, Float, Enum
from sqlalchemy.orm import declarative_base
import uuid
import enum
from sqlalchemy import Integer, Date, Time, ForeignKey
from sqlalchemy.orm import relationship

Base = declarative_base()

def generate_uuid():
    return str(uuid.uuid4())

class IrrigationEnum(str, enum.Enum):
    CANAL = "Canal"
    TUBE_WELL = "Tube well"
    DRIP = "Drip"
    RAINFED = "Rainfed"
    OTHER = "Other"

class SoilTypeEnum(str, enum.Enum):
    ALLUVIAL = "Alluvial"
    RED = "Red"
    BLACK = "Black"
    LATERITE = "Laterite"
    ARID = "Arid"
    OTHER = "Other"

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True, default=generate_uuid)
    name = Column(String, nullable=False)
    phone = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)

    # Onboarding fields
    land_size = Column(Float, nullable=True)
    irrigation = Column(Enum(IrrigationEnum), nullable=True)
    irrigation_other = Column(String, nullable=True)   # if Other selected
    soil_type = Column(Enum(SoilTypeEnum), nullable=True)
    soil_type_other = Column(String, nullable=True)    # if Other selected
    location = Column(String, nullable=True)


