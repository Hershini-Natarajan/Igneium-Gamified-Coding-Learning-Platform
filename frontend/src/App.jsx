import React, { useState } from "react";
import API from "./services/api";

export default function App() {
  const [code, setCode] = useState("print(\"Hello, CodeQuest!\")");
  const [result, setResult] = useState(null);
  const [aiHint, setAiHint] = useState("");

  const handleSubmitQuest = async () => {
    try {
      const res = await API.post("/submissions", { level_id: 1, code });
      setResult(res.data);
    } catch (err) {
      alert("Submission failed. Make sure FastAPI backend is running!");
    }
  };

  const handleAskMentor = async () => {
    try {
      const res = await API.post("/ai-mentor/review", {
        code,
        problem_statement: "Output Hello, CodeQuest!",
      });
      setAiHint(res.data.hint);
    } catch (err) {
      alert("AI Mentor error. Make sure FastAPI backend is running!");
    }
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0f172a", color: "white", padding: "2rem", fontFamily: "sans-serif" }}>
      <header style={{ borderBottom: "1px solid #334155", paddingBottom: "1rem", marginBottom: "2rem" }}>
        <h1 style={{ color: "#fbbf24", margin: 0 }}>⚔️ CodeQuest — Python Kingdom</h1>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
        <div style={{ backgroundColor: "#1e293b", padding: "1.5rem", borderRadius: "0.75rem" }}>
          <h2 style={{ color: "#fcd34d", marginTop: 0 }}>Level 1: The Awakening Spell</h2>
          <p style={{ color: "#cbd5e1" }}>Write a Python script that outputs <code>Hello, CodeQuest!</code> to restore light to the kingdom.</p>
          <textarea
            rows="10"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            style={{ width: "100%", fontFamily: "monospace", backgroundColor: "#020617", color: "#4ade80", padding: "1rem", borderRadius: "0.5rem", border: "1px solid #334155", boxSizing: "border-box", fontSize: "1rem" }}
          />
          <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
            <button onClick={handleSubmitQuest} style={{ padding: "0.75rem 1.5rem", backgroundColor: "#22c55e", color: "white", fontWeight: "bold", border: "none", borderRadius: "0.25rem", cursor: "pointer" }}>
              Submit Code
            </button>
            <button onClick={handleAskMentor} style={{ padding: "0.75rem 1.5rem", backgroundColor: "#3b82f6", color: "white", fontWeight: "bold", border: "none", borderRadius: "0.25rem", cursor: "pointer" }}>
              🤖 Ask AI Mentor
            </button>
          </div>
        </div>

        <div style={{ backgroundColor: "#1e293b", padding: "1.5rem", borderRadius: "0.75rem" }}>
          <h2 style={{ color: "#e2e8f0", marginTop: 0 }}>Quest Feedback</h2>
          {result && (
            <div style={{ padding: "1rem", borderRadius: "0.5rem", backgroundColor: result.passed ? "#064e3b" : "#7f1d1d", border: result.passed ? "1px solid #10b981" : "1px solid #f43f5e", marginBottom: "1rem" }}>
              <p style={{ fontWeight: "bold", margin: 0 }}>{result.message}</p>
              {result.passed && <p style={{ color: "#fbbf24", marginTop: "0.5rem", marginBottom: 0 }}>+{result.xp_earned} XP Earned!</p>}
            </div>
          )}
          {aiHint && (
            <div style={{ padding: "1rem", borderRadius: "0.5rem", backgroundColor: "#1e3a8a", border: "1px solid #3b82f6" }}>
              <p style={{ fontWeight: "bold", margin: "0 0 0.5rem 0", color: "#60a5fa" }}>🧙‍♂️ AI Mentor Advice:</p>
              <p style={{ margin: 0, color: "#bfdbfe" }}>{aiHint}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
