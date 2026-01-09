from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel
import os, uuid, traceback
from gtts import gTTS
import openai
from typing import Optional, Dict, List
from dotenv import load_dotenv

load_dotenv()
openai.api_key = os.getenv("OPENAI_API_KEY")

router = APIRouter()

# ✅ Always resolve path relative to this file's directory
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
AUDIO_DIR = os.path.join(BASE_DIR, "..", "generated_audio")
AUDIO_DIR = os.path.abspath(AUDIO_DIR)

if not os.path.exists(AUDIO_DIR):
    os.makedirs(AUDIO_DIR)

# ✅ Store conversations in memory per session (simple dict)
conversations: Dict[str, List[Dict[str, str]]] = {}

class ChatRequest(BaseModel):
    text: str
    language: str = "ml"  # default Malayalam
    session_id: str = "default"  # ✅ new field to track conversation

class ChatResponse(BaseModel):
    text: str
    audio_url: Optional[str] = None


@router.post("/message", response_model=ChatResponse)
async def chat_message(req: ChatRequest):
    query = req.text.strip()
    if not query:
        raise HTTPException(status_code=400, detail="Empty message")

    # ✅ Initialize session if not exists
    if req.session_id not in conversations:
        conversations[req.session_id] = [
            {
                "role": "system",
                "content": (
                    "You are a helpful farming assistant. "
                    "For every reply: "
                    "1. First write the answer in Malayalam. "
                    "2. Then write the English translation on a new line. "
                    "Keep responses clear and short."
                ),
            }
        ]

    # Add user message to session
    conversations[req.session_id].append({"role": "user", "content": query})

    # Generate reply text in BOTH languages
    if openai.api_key:
        try:
            completion = openai.chat.completions.create(
                model="gpt-4o-mini",
                messages=conversations[req.session_id],  # ✅ pass full history
            )
            reply_text = completion.choices[0].message.content.strip()

            # ✅ Save assistant reply back to conversation
            conversations[req.session_id].append(
                {"role": "assistant", "content": reply_text}
            )
        except Exception:
            traceback.print_exc()
            reply_text = (
                "ക്ഷമിക്കണം — ഇപ്പോൾ മറുപടി നൽകാൻ കഴിഞ്ഞില്ല.\n"
                "Sorry — I couldn’t reply right now."
            )
    else:
        reply_text = f"നിങ്ങൾ ചോദിച്ചത്: {query}\nYou asked: {query}"

    # Convert ONLY Malayalam part → MP3
    try:
        malayalam_part = reply_text.split("\n")[0].strip()
        filename = f"{uuid.uuid4().hex}.mp3"
        filepath = os.path.join(AUDIO_DIR, filename)

        tts = gTTS(malayalam_part, lang="ml")
        tts.save(filepath)

        audio_url = f"/assistant/audio/{filename}"
    except Exception:
        traceback.print_exc()
        audio_url = None

    return {"text": reply_text, "audio_url": audio_url}


# ✅ Route to serve generated audio files
@router.get("/audio/{filename}")
async def get_audio(filename: str):
    filepath = os.path.join(AUDIO_DIR, filename)
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="Audio file not found")
    return FileResponse(filepath, media_type="audio/mpeg")
