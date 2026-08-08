import React from "react";

export default function Navbar({ 
  userStats, 
  currentLevel, 
  onReturnToMap, 
  onOpenSettings,
  onRefreshQuestions,
  isLoadingQuestions 
}) {
  return (
    <header className="navbar">
      <div className="nav-brand" onClick={onReturnToMap} style={{ cursor: "pointer" }}>
        <div className="brand-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.9 6.91a2.12 2.12 0 0 1-3-3l6.91-6.9a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
          </svg>
        </div>
        <span>CodeQuest</span>
      </div>

      <nav className="nav-links">
        <button className="nav-link active">
          <span>⚔️</span> Level {currentLevel?.order || 1}: {currentLevel?.title || "Quest"}
        </button>
        <button className="nav-link" onClick={onReturnToMap}>
          <span>🗺️</span> Quest Path Map
        </button>
        <button 
          className="nav-link" 
          onClick={onRefreshQuestions}
          disabled={isLoadingQuestions}
          style={{ background: "rgba(139, 92, 246, 0.2)", border: "1px solid rgba(139, 92, 246, 0.4)", color: "#c084fc" }}
        >
          <span>🎲</span> {isLoadingQuestions ? "Generating..." : "Fresh Gemini Questions"}
        </button>
        <button className="nav-link" onClick={onOpenSettings}>
          <span>⚙️</span> Gemini Settings
        </button>
      </nav>

      <div className="user-stats-bar">
        <div className="stat-pill streak" title="Current Daily Streak">
          <span>🔥</span> {userStats.streak} Days
        </div>
        <div className="stat-pill gems" title="Gems Earned">
          <span>💎</span> {userStats.gems}
        </div>
        <div className="stat-pill xp" title="Total Experience Points">
          <span>⚡</span> {userStats.xp} XP
        </div>

        <div 
          onClick={onOpenSettings}
          title="Open AI & Game Settings"
          style={{ 
            width: "36px", 
            height: "36px", 
            borderRadius: "50%", 
            background: "linear-gradient(135deg, #f59e0b, #d97706)", 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center", 
            fontWeight: "bold", 
            fontSize: "0.875rem", 
            border: "2px solid rgba(255,255,255,0.2)", 
            cursor: "pointer" 
          }}
        >
          K
        </div>
      </div>
    </header>
  );
}
