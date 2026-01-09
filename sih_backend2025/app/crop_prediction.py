from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import joblib
import os
from app.ml_model import Decision_Node, Leaf, Question, classify, print_leaf

router = APIRouter()
MODEL_PATH = "models/crop_prediction/filetest2.pkl"

# Load model
try:
    dt_model_final = joblib.load(MODEL_PATH)
    print("Model loaded successfully!")
except Exception as e:
    dt_model_final = None
    print(f"Error loading model: {e}")

# Define input schema
class CropRequest(BaseModel):
    state: str
    district: str
    season: str

# POST endpoint that accepts JSON
@router.post("/predict")
def predict_crop(request: CropRequest):
    if dt_model_final is None:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    testing_data = [[request.state, request.district, request.season]]
    result = {}
    for row in testing_data:
        result = print_leaf(classify(row, dt_model_final))
    
    return {"predictions": result}
