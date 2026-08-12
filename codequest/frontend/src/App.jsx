import React, { useState } from "react";
import API from "./services/api";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("print('Hello, CodeQuest!')");
  const [result, setResult] = useState(null);
  const [aiHint, setAiHint] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("username", username);
      formData.append("password", password);

      const res = await API.post("/auth/login", formData);
      localStorage.setItem("token", res.data.access_token);
      setToken(res.data.access_token);
      alert("Welcome Coder!");
    } catch (err) {
      alert("Invalid login credentials.");
    }
  };

  const handleSubmitQuest = async () => {
    try {
      const res = await API.post("/submissions", { level_id: 1, code });
      setResult(res.data);
    } catch (err) {
      alert("Failed to submit solution.");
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
      alert("AI Mentor is sleeping right now.");
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4">
        <h1 className="text-4xl font-bold text-amber-400 mb-6">🎮 CodeQuest</h1>
        <form onSubmit={handleLogin} className="bg-slate-800 p-6 rounded-lg shadow-lg w-80 space-y-4">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-2 rounded bg-slate-700 text-white focus:outline-none"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 rounded bg-slate-700 text-white focus:outline-none"
            required
          />
          <button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 font-bold py-2 rounded">
            Start Quest
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      <header className="flex justify-between items-center border-b border-slate-700 pb-4 mb-6">
        <h1 className="text-2xl font-bold text-amber-400">⚔️ CodeQuest — Python Kingdom</h1>
        <button
          onClick={() => {
            localStorage.clear();
            setToken("");
          }}
          className="bg-red-500 text-xs px-3 py-1.5 rounded"
        >
          Logout
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-800 p-6 rounded-xl space-y-4">
          <h2 className="text-xl font-bold text-amber-300">Level 1: The Awakening Spell</h2>
          <p className="text-slate-300 text-sm">
            The Bug King corrupted the kingdom. Write a Python script that outputs <code>Hello, CodeQuest!</code> to break the curse.
          </p>

          <textarea
            rows="6"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full font-mono bg-slate-950 text-green-400 p-3 rounded border border-slate-700 focus:outline-none"
          />

          <div className="flex gap-3">
            <button onClick={handleSubmitQuest} className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded font-bold">
              Submit Code
            </button>
            <button onClick={handleAskMentor} className="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded font-bold">
              🤖 Ask AI Mentor
            </button>
          </div>
        </div>

        <div className="bg-slate-800 p-6 rounded-xl space-y-4">
          <h2 className="text-xl font-bold text-slate-200">Quest Status</h2>
          {result && (
            <div className={`p-4 rounded ${result.passed ? "bg-green-900/50 border border-green-500" : "bg-red-900/50 border border-red-500"}`}>
              <p className="font-bold">{result.message}</p>
              {result.passed && <p className="text-sm text-amber-400 mt-1">+{result.xp_earned} XP Earned!</p>}
            </div>
          )}

          {aiHint && (
            <div className="bg-blue-900/40 border border-blue-500 p-4 rounded text-sm text-blue-200">
              <p className="font-bold mb-1">🧙‍♂️ AI Mentor Advice:</p>
              <p>{aiHint}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}