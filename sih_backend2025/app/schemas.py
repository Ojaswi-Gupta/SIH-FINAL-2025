from pydantic import BaseModel, ConfigDict
from typing import Optional
from enum import Enum

class IrrigationEnum(str, Enum):
    CANAL = "Canal"
    TUBE_WELL = "Tube well"
    DRIP = "Drip"
    RAINFED = "Rainfed"
    OTHER = "Other"

class SoilTypeEnum(str, Enum):
    ALLUVIAL = "Alluvial"
    RED = "Red"
    BLACK = "Black"
    LATERITE = "Laterite"
    ARID = "Arid"
    OTHER = "Other"

class UserCreate(BaseModel):
    name: str
    phone: str
    password: str

class UserLogin(BaseModel):
    phone: str
    password: str

class UserResponse(BaseModel):
    id: str
    name: str
    phone: str
    model_config = ConfigDict(from_attributes=True)

class OnboardingUpdate(BaseModel):
    land_size: Optional[float]
    irrigation: Optional[IrrigationEnum]
    irrigation_other: Optional[str] = None
    soil_type: Optional[SoilTypeEnum]
    soil_type_other: Optional[str] = None
    location: Optional[str]
