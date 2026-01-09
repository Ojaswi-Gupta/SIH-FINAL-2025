"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import {
  FaSeedling,
  FaWhatsapp,
  FaCalendarAlt,
  FaHandsHelping,
  FaInfoCircle,
  FaMicrophone,
  FaPaperPlane,
} from "react-icons/fa";

export default function ChatBot() {
  const router = useRouter();
  const [farmerName, setFarmerName] = useState<string>("");
  const [messages, setMessages] = useState<
    { sender: string; text: string; audio_url?: string }[]
  >([]);
  const [input, setInput] = useState("");
  const [recording, setRecording] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const latestAudioRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const BACKEND_URL = "http://localhost:8000";

  // Fetch farmer name
  useEffect(() => {
    async function fetchFarmerName() {
      try {
        const res = await fetch(`${BACKEND_URL}/auth/me`, {
          method: "GET",
          credentials: "include",
        });
        const data = await res.json();
        setFarmerName(data.name);
      } catch {
        setFarmerName("Farmer");
      }
    }
    fetchFarmerName();
  }, []);

  // Scroll on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-play bot audio
  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    if (lastMsg && lastMsg.sender === "bot" && lastMsg.audio_url) {
      if (latestAudioRef.current) latestAudioRef.current.pause();

      let audioSrc = lastMsg.audio_url;
      if (audioSrc.startsWith("/")) audioSrc = `${BACKEND_URL}${audioSrc}`;

      const audio = new Audio(audioSrc);
      latestAudioRef.current = audio;
      audio.play().catch((err) =>
        console.error("Auto-play blocked by browser:", err)
      );
    }
  }, [messages]);

  // --- Send text message ---
  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    setMessages((prev) => [...prev, { sender: "farmer", text }]);
    setInput("");

    try {
      const res = await fetch(`${BACKEND_URL}/assistant/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language: "ml" }),
      });
      if (!res.ok) throw new Error("Server error");
      const data = await res.json();

      let audio_url = data.audio_url;
      if (audio_url && audio_url.startsWith("/"))
        audio_url = `${BACKEND_URL}${audio_url}`;

      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: data.text, audio_url },
      ]);
    } catch (err) {
      console.error("Bot reply failed:", err);
    }
  };

  // --- Speech Recording ---
  const toggleRecording = async () => {
    if (recording) {
      mediaRecorderRef.current?.stop();
      setRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, {
            type: "audio/webm",
          });
          const formData = new FormData();
          formData.append("file", audioBlob, "voice.webm");

          try {
            const res = await fetch(`${BACKEND_URL}/assistantspeech/transcribe`, {
              method: "POST",
              body: formData,
            });
            if (!res.ok) throw new Error("Transcription failed");
            const data = await res.json();
            if (data.text) {
              sendMessage(data.text);
            }
          } catch (err) {
            console.error("Speech upload failed:", err);
          }
        };

        mediaRecorderRef.current = mediaRecorder;
        mediaRecorder.start();
        setRecording(true);
      } catch (err) {
        console.error("Mic access denied:", err);
      }
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-cover bg-center"
      style={{ backgroundImage: "url('/chatbot.jpg')" }}
    >
      {/* Navbar */}
      <nav className="flex justify-between items-center px-6 py-4 bg-[#4a8d5f] text-white shadow-md">
        <h1
          className="text-2xl font-bold cursor-pointer"
          onClick={() => router.push("/")}
        >
          🌾 Krishi Sakhi
        </h1>
        <div className="flex gap-5 text-lg">
          <Link href="/cropPredict" title="Crop Guidance">
            <FaSeedling className="cursor-pointer hover:scale-110 transition" />
          </Link>
          <Link href="/whatsapp" title="WhatsApp Help">
            <FaWhatsapp className="cursor-pointer hover:scale-110 transition" />
          </Link>
          <Link href="/tasks" title="Work Calendar">
            <FaCalendarAlt className="cursor-pointer hover:scale-110 transition" />
          </Link>
          <Link href="/support" title="Farmer Support">
            <FaHandsHelping className="cursor-pointer hover:scale-110 transition" />
          </Link>
          <Link href="/about" title="About Project">
            <FaInfoCircle className="cursor-pointer hover:scale-110 transition" />
          </Link>
        </div>
      </nav>

      {/* Chat Messages */}
      <div className="flex-grow overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${
              msg.sender === "farmer" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`px-4 py-2 rounded-2xl shadow-md max-w-xs text-sm ${
                msg.sender === "farmer"
                  ? "bg-gray-200 text-gray-800"
                  : "bg-[#4a8d5f] text-black"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

    {/* Centered Search Bar */}
<div className="flex flex-1 justify-center items-center">
  <div className="bg-[#ffffff] rounded-full px-4 py-2 shadow-lg flex items-center">
    <input
      type="text"
      placeholder="Type or use mic..."
      className="flex-grow outline-none px-3 text-black text-sm placeholder-white bg-transparent"
      value={input}
      onChange={(e) => setInput(e.target.value)}
      onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
    />
    <button
      onClick={() => sendMessage(input)}
      className="ml-2 bg-white text-[#4a8d5f] p-2 rounded-full shadow hover:bg-gray-100 transition"
    >
      <FaPaperPlane size={14} />
    </button>
    <button
      onClick={toggleRecording}
      className={`ml-2 p-2 rounded-full ${
        recording
          ? "bg-red-500 text-white animate-pulse"
          : "bg-white text-[#4a8d5f] hover:bg-gray-100"
      }`}
      title="Voice Input"
    >
      <FaMicrophone size={14} />
    </button>
  </div>
</div>

      </div>
    
  );
}
