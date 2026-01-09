# main.py
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from twilio.rest import Client
from dotenv import load_dotenv
from fastapi.responses import JSONResponse

# Import routers
from app.auth import router as auth_router
from app.crop_prediction import router as crop_router
from app.farmer_assistant.chat_router import router as chat_router
from app.farmer_assistant.speech_router import router as speech_router
from app.calendar_router import router as calendar_router
from app.task_router import router as task_router
from app.models import Base
from app.database import engine

from app.pest_prediction.pest_predictor_router import router as pest_router

# --- Load env variables ---
load_dotenv()

# --- DB Tables ---
Base.metadata.create_all(bind=engine)

# --- FastAPI Initialization ---
app = FastAPI(title="Crop Prediction + Auth + Farmer Assistant API")

# --- CORS ---
origins = ["http://localhost:3000"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Routers ---
app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(crop_router, prefix="/crop", tags=["Crop Prediction"])
app.include_router(chat_router, prefix="/assistant")
app.include_router(speech_router, prefix="/assistantspeech")
app.include_router(calendar_router, prefix="/calendar")
app.include_router(task_router, prefix="/task")
app.include_router(pest_router, prefix="/pest", tags=["Pest Prediction"]) # <--- ADD THIS LINE

# --- Twilio Setup ---
account_sid = os.getenv("TWILIO_ACCOUNT_SID")
auth_token = os.getenv("TWILIO_AUTH_TOKEN")
twilio_number = os.getenv("TWILIO_PHONE_NUMBER")
my_number = os.getenv("MY_NUMBER")

if not all([account_sid, auth_token, twilio_number, my_number]):
    raise RuntimeError("⚠️ Missing Twilio environment variables in .env")

client = Client(account_sid, auth_token)

# --- TwiML Bin URL ---
TWIML_BIN_URL = "https://handler.twilio.com/twiml/EHd0007533e6532364747f499c8420339f"

# --- API Endpoint to trigger a call ---
@app.post("/call-agent")
def call_agent():
    try:
        call = client.calls.create(
            to=my_number,
            from_=twilio_number,
            url=TWIML_BIN_URL
        )
        return JSONResponse(content={"status": "✅ Call initiated", "sid": str(call.sid)})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- Root Endpoint ---
@app.get("/")
def root():
    return {"message": "Crop, Pest, and Advisor API is running 🚜"}
