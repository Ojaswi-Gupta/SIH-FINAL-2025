"use client";

import React, { useState } from "react";
import { FaWhatsapp, FaCloudSun, FaNewspaper, FaBell, FaLeaf, FaSeedling, FaTractor } from "react-icons/fa";

export default function FarmerBot() {
  const phone = "+919064656033"; // Hardcoded number
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSend = async (msg?: string) => {
    const finalMessage = msg || message;
    if (!finalMessage) {
      setStatus("❌ Please enter a message.");
      return;
    }

    setLoading(true);
    setStatus(null);

    try {
      const formData = new FormData();
      formData.append("From", `whatsapp:${phone}`);
      formData.append("Body", finalMessage);

      const res = await fetch("http://localhost:8000/task/whatsapp", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        setStatus("✅ Message sent successfully! Check WhatsApp.");
      } else {
        const text = await res.text();
        setStatus(`❌ Failed: ${text}`);
      }
    } catch (err: any) {
      setStatus(`❌ Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-green-100 via-emerald-200 to-teal-300">
      {/* Kerala Inspired Animated Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 text-green-300 text-6xl animate-bounce opacity-20">
          <FaLeaf />
        </div>
        <div className="absolute bottom-20 right-20 text-green-500 text-6xl animate-pulse opacity-30">
          🌴
        </div>
        <div className="absolute top-40 right-1/4 w-36 h-36 bg-gradient-to-r from-yellow-200 to-green-300 rounded-full opacity-20 animate-pulse"></div>
      </div>

      <div className="relative z-10 flex items-center justify-center px-8 py-12 min-h-screen">
        <div className="flex flex-row items-center justify-between w-full max-w-7xl gap-16">
          
          {/* Left Content */}
          <div className="flex-1 max-w-xl space-y-8 animate-fade-in">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl font-black bg-gradient-to-r from-green-700 via-emerald-600 to-teal-600 bg-clip-text text-transparent flex items-center gap-3 animate-slide-up">
                🌾 FarmSawa Bot
              </h1>
              <p className="text-lg font-medium text-gray-700">ഫാർമേഴ്സിന്റെ കൂട്ടുകാരൻ (Farmer’s Companion)</p>
              <div className="h-1 w-32 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full animate-scale-in"></div>
            </div>

            <p className="text-xl text-gray-700 leading-relaxed animate-slide-up" style={{ animationDelay: "0.2s" }}>
              Stay connected with real-time weather, farming news, pest alerts, and reminders – right on WhatsApp.
            </p>

            {/* Feature Cards */}
            <div className="grid grid-cols-2 gap-4 animate-slide-up" style={{ animationDelay: "0.4s" }}>
              <div className="bg-white/70 backdrop-blur-sm p-4 rounded-xl border border-green-100 hover:shadow-lg transition-all duration-300 hover:scale-105">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center text-white">
                    🌦
                  </div>
                  <span className="font-semibold text-gray-800">Weather Updates</span>
                </div>
              </div>
              <div className="bg-white/70 backdrop-blur-sm p-4 rounded-xl border border-green-100 hover:shadow-lg transition-all duration-300 hover:scale-105">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center text-white">
                    📢
                  </div>
                  <span className="font-semibold text-gray-800">Task Reminders</span>
                </div>
              </div>
              <div className="bg-white/70 backdrop-blur-sm p-4 rounded-xl border border-green-100 hover:shadow-lg transition-all duration-300 hover:scale-105">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-pink-500 rounded-lg flex items-center justify-center text-white">
                    🐛
                  </div>
                  <span className="font-semibold text-gray-800">Pest Alerts</span>
                </div>
              </div>
              <div className="bg-white/70 backdrop-blur-sm p-4 rounded-xl border border-green-100 hover:shadow-lg transition-all duration-300 hover:scale-105">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center text-white">
                    📰
                  </div>
                  <span className="font-semibold text-gray-800">Agri News</span>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="bg-white/80 backdrop-blur-lg p-8 rounded-3xl shadow-2xl border border-white/20 animate-slide-up" style={{ animationDelay: "0.6s" }}>
              <h3 className="text-2xl font-bold text-green-800 flex items-center gap-2">
                💬 Connect with FarmSawa
              </h3>
              <textarea
                placeholder="Type your query... (ഉദാ: weather Kochi)"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-4 p-4 border-2 border-green-200 rounded-xl h-28 resize-none focus:ring-4 focus:ring-green-500/20 focus:border-green-500 outline-none bg-white/50"
              />

              <button
                onClick={() => handleSend()}
                disabled={loading}
                className="w-full mt-4 flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-xl shadow-xl hover:scale-105 transition-all duration-300 disabled:opacity-70"
              >
                {loading ? "Sending..." : "Try on WhatsApp"}
                {!loading && <FaWhatsapp size={22} className="animate-bounce" />}
              </button>

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-3 justify-center mt-6">
                <button
                  onClick={() => handleSend("weather")}
                  className="px-6 py-3 bg-gradient-to-r from-sky-500 to-blue-500 text-white rounded-full hover:scale-110 transition-all duration-300"
                >
                  🌦 Weather
                </button>
                <button
                  onClick={() => handleSend("news")}
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-full hover:scale-110 transition-all duration-300"
                >
                  📰 News
                </button>
                <button
                  onClick={() => handleSend("tasks")}
                  className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full hover:scale-110 transition-all duration-300"
                >
                  🔔 Reminders
                </button>
              </div>

              {/* Status */}
              {status && (
                <div
                  className={`mt-6 p-4 rounded-2xl text-center font-medium transition-all duration-300 ${
                    status.startsWith("✅")
                      ? "bg-green-100 text-green-800 border-2 border-green-200"
                      : "bg-red-100 text-red-800 border-2 border-red-200"
                  }`}
                >
                  {status}
                </div>
              )}
            </div>
          </div>

          {/* Right Visual */}
          <div className="flex-1 flex justify-center items-center animate-float">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 rounded-full blur-2xl opacity-20 group-hover:opacity-30 transition-opacity duration-500 scale-110"></div>
              <div className="relative bg-gradient-to-br from-white via-green-50 to-emerald-50 rounded-full p-8 shadow-2xl border-4 border-white/50">
                <img
                  src="/farmer-bot.png"
                  alt="FarmSawa Bot - Farming Assistant"
                  className="rounded-full w-80 h-80 object-cover shadow-xl hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute -top-4 -right-4 w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white text-2xl shadow-lg animate-bounce">
                  🌴
                </div>
                <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-full flex items-center justify-center text-white text-xl shadow-lg animate-pulse">
                  🚜
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scale-in {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-fade-in { animation: fade-in 0.8s ease-out forwards; }
        .animate-slide-up { animation: slide-up 0.8s ease-out forwards; opacity: 0; }
        .animate-scale-in { animation: scale-in 0.8s ease-out forwards; }
        .animate-float { animation: float 3s ease-in-out infinite; }
      `}</style>
    </div>
  );
}
