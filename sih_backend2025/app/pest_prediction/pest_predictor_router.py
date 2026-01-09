
from fastapi import APIRouter, File, UploadFile, HTTPException
import tensorflow as tf
from PIL import Image
import numpy as np
import io
import os

# Use APIRouter instead of FastAPI
router = APIRouter()

# --- ML MODEL LOADING ---
# Construct a path to the model file relative to this router file
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'pest_classification_model.h5')
try:
  model = tf.keras.models.load_model(MODEL_PATH)
except Exception as e:
  print(f"Error loading pest model: {e}")
  model = None

# Class names must match the order the model was trained on
CLASS_NAMES = [
  'aphids', 'armyworm', 'beetle', 'bollworm',
  'grasshopper', 'mites', 'mosquito', 'sawfly', 'stem_borer'
]

# --- IMAGE PREPROCESSING ---
def preprocess_image(image_bytes: bytes):
  img = Image.open(io.BytesIO(image_bytes))
  img = img.resize((224, 224))
  img_array = np.array(img)
  img_array = img_array / 255.0
  img_array = np.expand_dims(img_array, axis=0)
  return img_array

# --- API ENDPOINT ---
# Change @app.post to @router.post
@router.post("/predict")
async def predict(image: UploadFile = File(...)):
  if not model:
    raise HTTPException(status_code=500, detail="Pest identification model is not loaded")

  try:
    image_bytes = await image.read()
    processed_image = preprocess_image(image_bytes)

    prediction = model.predict(processed_image)
    predicted_class_index = np.argmax(prediction[0])
    predicted_pest = CLASS_NAMES[predicted_class_index]
    confidence = float(np.max(prediction[0]))

    print(f"Pest Prediction: {predicted_pest}, Confidence: {confidence:.2f}")
    return {
      'pest': predicted_pest.replace('_', ' ').title(),
      'confidence': f'{confidence:.2f}'
    }
  except Exception as e:
    raise HTTPException(status_code=500, detail=str(e))
