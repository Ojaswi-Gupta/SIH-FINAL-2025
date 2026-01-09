"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    try {
      const res = await fetch("http://127.0.0.1:8000/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, password }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.detail || "Signup failed");
        return;
      }
      const user = await res.json();
      localStorage.setItem("user", JSON.stringify(user));
      router.push("/dashboard");
    } catch (err) {
      setError("🚨 Server error. Please try again later.");
    }
  }

  return (
    <div
      style={{
        height: "100vh", // full viewport
        width: "100vw",
        overflow: "hidden", // removes scrollbars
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
      {/* Dark overlay */}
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

      {/* Signup Card */}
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
          🌾 Farmer Signup
        </h1>

        <p
          style={{
            textAlign: "center",
            marginBottom: 20,
            fontSize: 15,
            color: "#333",
          }}
        >
          Join our community to get personalized farming alerts & advice.
        </p>

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: 14 }}
        >
          <input
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{
              padding: "12px 14px",
              borderRadius: 8,
              border: "1.5px solid #9ac59d",
              fontSize: 16,
            }}
          />
          <input
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            pattern="\d+"
            style={{
              padding: "12px 14px",
              borderRadius: 8,
              border: "1.5px solid #9ac59d",
              fontSize: 16,
            }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              padding: "12px 14px",
              borderRadius: 8,
              border: "1.5px solid #9ac59d",
              fontSize: 16,
            }}
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            style={{
              padding: "12px 14px",
              borderRadius: 8,
              border: "1.5px solid #9ac59d",
              fontSize: 16,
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
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "#3a6a1f")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "#4c8c2a")
            }
          >
            Sign Up
          </button>

          {error && (
            <p style={{ color: "#b92e2e", fontWeight: "600", marginTop: 10 }}>
              {error}
            </p>
          )}
        </form>

        <p style={{ marginTop: 20, textAlign: "center", color: "#444" }}>
          Already a member?{" "}
          <a
            href="/login"
            style={{
              color: "#4c8c2a",
              fontWeight: "600",
              textDecoration: "none",
            }}
          >
            Log in
          </a>
        </p>
      </div>
    </div>
  );
}
