"use client";

import { useState } from "react";

export default function CallAgentButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleCall = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/call-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to_number: "+919100535977" }), // your number
      });

      if (response.ok) {
        const data = await response.json();
        setMessage("📞 Call initiated! SID: " + data.call_sid);
      } else {
        const err = await response.json();
        setMessage("❌ Error: " + err.detail);
      }
    } catch (error: any) {
      setMessage("❌ Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-2">
      <button
        onClick={handleCall}
        disabled={loading}
        className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:bg-gray-400"
      >
        {loading ? "Calling..." : "Call Advisor"}
      </button>
      {message && <p className="text-sm text-gray-800">{message}</p>}
    </div>
  );
}
