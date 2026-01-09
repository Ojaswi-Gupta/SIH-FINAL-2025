"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("http://127.0.0.1:8000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.detail || "⚠️ Invalid phone or password");
        return;
      }

      const user = await res.json();
      localStorage.setItem("user", JSON.stringify(user));
      router.push("/dashboard");
    } catch (err) {
      setError("🚨 Server error. Please try again later.");
    }
  }

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(""), 4000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  return (
    <div
      style={{
        height: "100vh", // take full viewport
        width: "100vw", // take full viewport
        overflow: "hidden", // 🚀 removes both scrollbars
        margin: 0,
        padding: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundImage: "url('/hero1.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        position: "relative",
      }}
    >
      {/* Overlay */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.45)",
        }}
      />

      {/* Login Card */}
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          padding: 28,
          borderRadius: 16,
          backgroundColor: "rgba(255,255,255,0.92)",
          boxShadow: "0 6px 16px rgba(0,0,0,0.25)",
          border: "2px solid #9ac59d",
          zIndex: 1,
        }}
      >
        <h1
          style={{
            textAlign: "center",
            marginBottom: 12,
            fontWeight: "bold",
            fontSize: 26,
            color: "#2f4f2f",
          }}
        >
          👨‍🌾 Farmer Login
        </h1>

        <p
          style={{
            textAlign: "center",
            marginBottom: 6,
            fontSize: 15,
            color: "#2f4f2f",
            fontWeight: "600",
          }}
        >
          കേരള കർഷകർക്കായി ലളിതമായ ബുദ്ധിമാനായ കാർഷിക മാർഗനിർദ്ദേശവും രേഖപ്പെടുത്തലും
        </p>

        <p
          style={{
            textAlign: "center",
            marginBottom: 20,
            fontSize: 14,
            color: "#333",
          }}
        >
          Smart farming advice and records, made simple for Kerala’s farmers
        </p>

        {error && (
          <div
            style={{
              backgroundColor: "#ffe6e6",
              color: "#b92e2e",
              padding: "10px 14px",
              borderRadius: 8,
              marginBottom: 16,
              fontWeight: "600",
              textAlign: "center",
              border: "1.5px solid #ffb3b3",
            }}
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: 14 }}
        >
          <label style={{ fontWeight: "600", color: "#2f4f2f" }}>
            Phone Number
          </label>
          <input
            placeholder="Enter your phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            pattern="\d+"
            style={{
              padding: "12px 14px",
              borderRadius: 8,
              border: "1.5px solid #9ac59d",
              fontSize: 16,
              outline: "none",
            }}
          />

          <label style={{ fontWeight: "600", color: "#2f4f2f" }}>
            Password
          </label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              padding: "12px 14px",
              borderRadius: 8,
              border: "1.5px solid #9ac59d",
              fontSize: 16,
              outline: "none",
            }}
          />

          <button
            type="submit"
            style={{
              padding: 12,
              backgroundColor: "#4c8c2a",
              color: "#fff",
              borderRadius: 8,
              fontWeight: "bold",
              fontSize: 18,
              cursor: "pointer",
              marginTop: 10,
              transition: "all 0.2s",
              border: "none",
            }}
          >
            Login
          </button>
        </form>

        <p style={{ marginTop: 20, textAlign: "center", color: "#444" }}>
          No account?{" "}
          <a
            href="/signup"
            style={{
              color: "#4c8c2a",
              fontWeight: "600",
              textDecoration: "none",
            }}
          >
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
}
