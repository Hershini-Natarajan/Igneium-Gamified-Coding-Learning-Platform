import React, { useState } from "react";

export default function FeedbackTerminalPanel({ result, aiHint, level }) {
  const [activeTab, setActiveTab] = useState("terminal"); // 'terminal' | 'ai' | 'guide'

  return (
    <div className="glass-panel terminal-panel">
      <div className="terminal-tabs">
        <button 
          className={`term-tab ${activeTab === "terminal" ? "active" : ""}`}
          onClick={() => setActiveTab("terminal")}
        >
          <span>💻</span> Test Output {result && (result.passed ? "✅" : "❌")}
        </button>
        <button 
          className={`term-tab ${activeTab === "ai" ? "active" : ""}`}
          onClick={() => setActiveTab("ai")}
        >
          <span>🧙‍♂️</span> AI Mentor {aiHint ? "✨" : ""}
        </button>
        <button 
          className={`term-tab ${activeTab === "guide" ? "active" : ""}`}
          onClick={() => setActiveTab("guide")}
        >
          <span>📖</span> Quest Guide
        </button>
      </div>

      <div className="terminal-body">
        {activeTab === "terminal" && (
          <>
            {result ? (
              <div className={`result-card ${result.passed ? "success" : "failure"}`}>
                <div className="result-header">
                  <span className="result-title">
                    {result.passed ? "🎉 Quest Solved! Kingdom Light Restored" : "⚔️ The Bug King Defeated Your Code"}
                  </span>
                  {result.passed && (
                    <span className="xp-gained">+{result.xp_earned || level.xp_reward} XP</span>
                  )}
                </div>
                <p style={{ margin: 0, fontSize: "0.875rem", color: result.passed ? "#d1fae5" : "#ffe4e6" }}>
                  {result.message}
                </p>
                <div style={{ display: "flex", gap: "1.5rem", marginTop: "0.5rem", fontSize: "0.75rem", color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>
                  <span>Runtime: 38 ms</span>
                  <span>Memory: 14.1 MB</span>
                  <span>Tests: {result.passed ? "1/1 Passed" : "0/1 Passed"}</span>
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <span style={{ fontSize: "2rem" }}>🧪</span>
                <p>Run or submit your Python code to see execution logs & test results here.</p>
              </div>
            )}
          </>
        )}

        {activeTab === "ai" && (
          <>
            {aiHint ? (
              <div className="ai-hint-card">
                <div className="ai-title">
                  <span>🧙‍♂️</span> {aiHint.mentor_title || "Grand Wizard AI Mentor"}
                </div>
                <div className="ai-content">
                  <p style={{ marginBottom: "0.5rem", fontWeight: 600 }}>Advice:</p>
                  <p style={{ margin: 0, paddingLeft: "0.5rem", borderLeft: "2px solid #6366f1" }}>
                    {typeof aiHint === "string" ? aiHint : aiHint.hint}
                  </p>
                </div>
                {aiHint.encouragement && (
                  <p style={{ fontSize: "0.8125rem", color: "#a5b4fc", fontStyle: "italic", margin: 0 }}>
                    "{aiHint.encouragement}"
                  </p>
                )}
              </div>
            ) : (
              <div className="empty-state">
                <span style={{ fontSize: "2rem" }}>🧙‍♂️</span>
                <p>Click "Ask AI Mentor" to get instant personalized debugging hints!</p>
              </div>
            )}
          </>
        )}

        {activeTab === "guide" && (
          <div style={{ fontSize: "0.875rem", color: "var(--text-muted)", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <h4 style={{ color: "#ffffff" }}>Concepts Covered:</h4>
            <ul style={{ paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              <li>Python <code>print()</code> function syntax</li>
              <li>String literals with single or double quotes</li>
              <li>Console output streams</li>
            </ul>
            <p>Hint: Ensure capitalization and punctuation match exact requirement.</p>
          </div>
        )}
      </div>
    </div>
  );
}
