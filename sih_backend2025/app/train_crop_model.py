# app/train_crop_model.py
import pandas as pd
import numpy as np
import joblib
import os
from app.ml_model import build_tree

print("Loading data...")
data = pd.read_csv("app/model/crop_prediction/preprocessed2.csv")
data['Season'] = data['Season'].str.rstrip()
data = data.drop(columns=['Unnamed: 0'], errors='ignore')

training_data = list(np.array(data))
print(f"Training data loaded: {len(training_data)} rows")

print("Training decision tree...")
model = build_tree(training_data)
print("Training complete!")

# Save model
MODEL_DIR = "models/crop_prediction"
os.makedirs(MODEL_DIR, exist_ok=True)
MODEL_PATH = os.path.join(MODEL_DIR, "filetest2.pkl")
joblib.dump(model, MODEL_PATH)
print(f"Model saved to {MODEL_PATH}")
