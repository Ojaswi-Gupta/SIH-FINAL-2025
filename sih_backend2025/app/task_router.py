# task_router.py
from fastapi import APIRouter, Form
from fastapi.responses import PlainTextResponse
import os, json, requests
from datetime import datetime, timedelta
from apscheduler.schedulers.background import BackgroundScheduler
from twilio.rest import Client
from dotenv import load_dotenv
from app import calendar_router
from deep_translator import GoogleTranslator
import threading

# ----------------- CONFIG -----------------
load_dotenv()
router = APIRouter()

DATA_FILE = os.path.join(os.path.dirname(__file__), "data.json")
file_lock = threading.Lock()

# Twilio
ACCOUNT_SID = os.getenv("ACCOUNT_SID")
AUTH_TOKEN = os.getenv("AUTH_TOKEN")
WHATSAPP_NUMBER = os.getenv("WHATSAPP_NUMBER")
client = Client(ACCOUNT_SID, AUTH_TOKEN)

# APIs
OPENWEATHER_KEY = os.getenv("OPENWEATHER_KEY")
GNEWS_KEY = os.getenv("GNEWS_KEY")

# ----------------- UTILS -----------------
def load_data():
    with file_lock:
        if not os.path.exists(DATA_FILE):
            return []
        try:
            return json.load(open(DATA_FILE, "r"))
        except Exception:
            return []

def save_data(data):
    with file_lock:
        with open(DATA_FILE, "w") as f:
            json.dump(data, f, indent=2)

def send_whatsapp(phone: str, msg: str):
    try:
        for i in range(0, len(msg), 1500):
            chunk = msg[i:i+1500]
            client.messages.create(
                from_=WHATSAPP_NUMBER,
                body=chunk,
                to=f"whatsapp:{phone}"
            )
        print(f"✅ WhatsApp sent to {phone}")
    except Exception as e:
        print(f"❌ WhatsApp failed: {e}")

def translate_to_malayalam(text: str) -> str:
    try:
        return GoogleTranslator(source="en", target="ml").translate(text)
    except Exception as e:
        print(f"⚠️ Translation failed: {e}")
        return text

# ----------------- SCHEDULER -----------------
def check_and_send_reminders():
    today = datetime.now().date()
    try:
        url = f"http://localhost:8000/calendar/{today}"
        res = requests.get(url, timeout=10).json()
        tasks = [t for t in res]
    except Exception as e:
        print(f"⚠️ Failed to fetch tasks: {e}")
        return

    now = datetime.now()
    updated_tasks = []   # ✅ fix

    for task in tasks:
        task_date = task.get("task_date") or task.get("date")
        task_time = task.get("task_time") or task.get("time") or "00:00"

        try:
            task_datetime = datetime.strptime(
                f"{task_date} {task_time}", "%Y-%m-%d %H:%M"
            )
        except Exception:
            updated_tasks.append(task)
            continue

        reminder_time = task_datetime - timedelta(minutes=1)

        if reminder_time <= now < task_datetime:
            phone = task.get("phone")
            if phone:
                msg = (
                    f"⏰ Reminder: {task.get('description', task.get('title','Task'))}\n"
                    f"📅 {task_date} ⏰ {task_time}"
                )
                send_whatsapp(phone, msg)
                print(f"📌 Reminder sent to {phone}: {msg}")

                task["status"] = "sent"
                task["updated_at"] = datetime.now().isoformat()

        updated_tasks.append(task)

    # Optional: only if you want local persistence
    save_data(updated_tasks)

# Start scheduler
scheduler = BackgroundScheduler()
scheduler.add_job(check_and_send_reminders, "interval", minutes=1)
scheduler.start()

# ----------------- WHATSAPP WEBHOOK -----------------
@router.post("/whatsapp")
def whatsapp_webhook(From: str = Form(...), Body: str = Form(...)):
    phone = From.replace("whatsapp:", "")
    message = Body.strip().lower()

    # 🌤 Weather
    if "weather" in message:
        location = "Kozhikode"
        msg_parts = Body.strip().split()
        if len(msg_parts) > 1:
            location = " ".join(msg_parts[1:])
        url = f"http://api.openweathermap.org/data/2.5/weather?q={location}&appid={OPENWEATHER_KEY}&units=metric"

        try:
            res = requests.get(url, timeout=10).json()
        except Exception as e:
            send_whatsapp(phone, f"⚠️ Failed to fetch weather: {e}")
            return PlainTextResponse("OK")

        if "main" in res and "weather" in res:
            temp = res["main"]["temp"]
            humidity = res["main"]["humidity"]
            weather_main = res["weather"][0]["main"]
            weather_desc = res["weather"][0]["description"]
            msg = f"🌤 Weather in {location}:\nTemp: {temp}°C\nHumidity: {humidity}%\n{weather_main} - {weather_desc}"
        else:
            error_msg = res.get("message", "Unknown error")
            msg = f"⚠️ Could not get weather for {location}. Error: {error_msg}"

        send_whatsapp(phone, msg)

    # 📝 Tasks
    elif "tasks" in message:
        today = calendar_router.get_today_date()
        try:
            url = f"http://localhost:8000/calendar/{today}"
            res = requests.get(url, timeout=10).json()
            today_tasks = [t for t in res]
        except Exception as e:
            send_whatsapp(phone, f"⚠️ Failed to fetch tasks: {e}")
            return PlainTextResponse("OK")

        if today_tasks:
            msg = f"📝 Tasks due today ({today}):\n"
            for t in today_tasks:
                task_desc = t.get("description") or t.get("title", "Task")
                task_time = t.get("task_time") or "00:00"
                msg += f"- {task_desc} at {task_time}\n"
                print(f"📌 DEBUG - Task for {phone}: {task_desc} at {task_time}")
        else:
            msg = f"✅ No tasks due today ({today})!"
        send_whatsapp(phone, msg)

    # 📰 News
    elif "news" in message:
        if not GNEWS_KEY:
            send_whatsapp(phone, "⚠️ News feature is unavailable because the API key is missing.")
            return PlainTextResponse("OK")

        params = {
            "q": "agriculture OR farming OR crops OR market OR price",
            "lang": "en",
            "token": GNEWS_KEY,
            "max": 5
        }

        try:
            res = requests.get("https://gnews.io/api/v4/search", params=params, timeout=10).json()
        except Exception as e:
            send_whatsapp(phone, f"⚠️ Failed to fetch news: {e}")
            return PlainTextResponse("OK")

        articles = res.get("articles", [])
        if not articles:
            msg = "No recent agriculture or pricing news."
        else:
            translated_news = []
            for art in articles[:5]:
                title = art.get("title", "No title")
                url = art.get("url", "")
                mal_title = translate_to_malayalam(title)
                translated_news.append(f"- {mal_title}\n🔗 {url}")

            msg = "📰 കാർഷിക & വില വാർത്തകൾ:\n\n" + "\n\n".join(translated_news)

        send_whatsapp(phone, msg)

    # ❓ Help
    else:
        msg = ("Hello! Reply with:\n"
               "- 'Weather <city>' for weather\n"
               "- 'Tasks' for today's tasks\n"
               "- 'News' for agriculture news (Malayalam + URLs)")
        send_whatsapp(phone, msg)

    return PlainTextResponse("OK")
