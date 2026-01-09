import os
import tempfile
import whisper
from fastapi import APIRouter, UploadFile, File, HTTPException
from openai import OpenAI, RateLimitError, APIError

router = APIRouter()
client = OpenAI()

# Load local Whisper model once (base is fast & decent)
local_model = whisper.load_model("base")

@router.post("/transcribe")
async def transcribe_audio(file: UploadFile = File(...)):
    try:
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp:
            tmp.write(await file.read())
            tmp_path = tmp.name

        # --- Step 1: Try OpenAI API ---
        try:
            with open(tmp_path, "rb") as audio_file:
                transcript = client.audio.transcriptions.create(
                    model="whisper-1",
                    file=audio_file
                )
            return {"text": transcript.text, "engine": "openai_api"}

        except RateLimitError:
            print("⚠️ OpenAI quota exceeded. Falling back to local Whisper...")
        except APIError as e:
            print(f"⚠️ OpenAI API error: {e}. Falling back to local Whisper...")

        # --- Step 2: Fallback to Local Whisper ---
        result = local_model.transcribe(tmp_path)
        return {"text": result["text"], "engine": "local_whisper"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
