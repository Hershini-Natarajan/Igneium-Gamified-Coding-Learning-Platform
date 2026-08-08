import React, { useState, useEffect } from "react";

export default function LevelMap({ 
  levels, 
  unlockedLevels, 
  completedLevels, 
  activeLevelId,
  userStats, 
  onSelectLevel, 
  onBackToLanding,
  onOpenSettings,
  onRefreshQuestions,
  isLoadingQuestions
}) {
  const [movingAvatarId, setMovingAvatarId] = useState(activeLevelId);
  const [isTravelling, setIsTravelling] = useState(false);

  // Smooth avatar travel animation effect when active level changes
  useEffect(() => {
    if (activeLevelId !== movingAvatarId) {
      setIsTravelling(true);
      const timer = setTimeout(() => {
        setMovingAvatarId(activeLevelId);
        setIsTravelling(false);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [activeLevelId]);

  // Positions for 5 levels on a stylized game map road (S-curve coordinates)
  const NODE_POSITIONS = [
    { x: 15, y: 75, label: "Level 1" },
    { x: 35, y: 35, label: "Level 2" },
    { x: 55, y: 70, label: "Level 3" },
    { x: 75, y: 30, label: "Level 4" },
    { x: 90, y: 65, label: "Level 5" }
  ];

  return (
    <div className="map-container">
      {/* Map Header */}
      <header className="map-header">
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <button className="btn-secondary" onClick={onBackToLanding} style={{ fontSize: "0.9rem" }}>
            ⬅️ Home
          </button>
          <h2 style={{ color: "#ffffff", fontSize: "1.25rem", margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
            🗺️ CodeQuest Realm Trail
          </h2>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <button 
            className="btn-secondary" 
            onClick={onRefreshQuestions}
            disabled={isLoadingQuestions}
            style={{ fontSize: "0.85rem", background: "rgba(139, 92, 246, 0.2)", borderColor: "#8b5cf6" }}
          >
            {isLoadingQuestions ? "⏳ Generating..." : "🎲 Fresh Gemini Questions"}
          </button>

          <button className="btn-secondary" onClick={onOpenSettings} style={{ fontSize: "0.85rem" }}>
            ⚙️ AI Settings
          </button>

          <div className="user-stats-bar">
            <div className="stat-pill streak">🔥 {userStats.streak} Days</div>
            <div className="stat-pill gems">💎 {userStats.gems}</div>
            <div className="stat-pill xp">⚡ {userStats.xp} XP</div>
          </div>
        </div>
      </header>

      {/* Main Game World Map Path Area */}
      <main className="game-realm-world">
        <div className="realm-intro-banner">
          <h2 className="path-title">Journey Through the Python Realm</h2>
          <p className="path-subtitle">
            Complete each level challenge to travel your Hero Avatar along the quest trail to defeat the Bug King!
          </p>
        </div>

        <div className="svg-map-canvas-container">
          {/* Decorative Background Grid / Stars */}
          <div className="realm-stars-bg"></div>

          {/* SVG Winding Path Connector Line */}
          <svg className="path-svg-layer" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="50%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Glowing Winding Quest Path */}
            <path
              d="M 15 75 Q 25 25, 35 35 T 55 70 T 75 30 T 90 65"
              fill="none"
              stroke="rgba(59, 130, 246, 0.25)"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M 15 75 Q 25 25, 35 35 T 55 70 T 75 30 T 90 65"
              fill="none"
              stroke="url(#pathGradient)"
              strokeWidth="3"
              strokeDasharray="4 2"
              filter="url(#glow)"
              className="animated-dash-path"
            />
          </svg>

          {/* Player Avatar Traveling Character */}
          {NODE_POSITIONS[movingAvatarId - 1] && (
            <div 
              className={`travelling-hero-avatar ${isTravelling ? "avatar-walking" : "avatar-standing"}`}
              style={{
                left: `${NODE_POSITIONS[movingAvatarId - 1].x}%`,
                top: `${NODE_POSITIONS[movingAvatarId - 1].y}%`
              }}
            >
              <div className="hero-speech-bubble">
                <span>Standing on Level {movingAvatarId}!</span>
              </div>
              <div className="hero-character-icon">🧙‍♂️</div>
              <div className="hero-shadow-aura"></div>
            </div>
          )}

          {/* Level Nodes along the Quest Path */}
          {levels.map((lvl, index) => {
            const isUnlocked = unlockedLevels.includes(lvl.id);
            const isCompleted = completedLevels.includes(lvl.id);
            const isCurrentHeroTarget = activeLevelId === lvl.id;
            const pos = NODE_POSITIONS[index] || { x: 20 * (index + 1), y: 50 };

            return (
              <div 
                key={lvl.id} 
                className="quest-node-anchor"
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              >
                <div className="node-interactive-wrapper">
                  <button
                    className={`realm-node-btn ${
                      isCompleted 
                        ? "node-completed" 
                        : isUnlocked 
                        ? "node-unlocked" 
                        : "node-locked"
                    } ${isCurrentHeroTarget ? "node-active-target" : ""}`}
                    onClick={() => isUnlocked && onSelectLevel(lvl.id)}
                    disabled={!isUnlocked}
                    title={`Level ${lvl.order}: ${lvl.title}`}
                  >
                    <div className="node-circle-inner">
                      {isCompleted ? (
                        <span className="node-icon">⭐</span>
                      ) : isUnlocked ? (
                        <span className="node-num">{lvl.order}</span>
                      ) : (
                        <span className="node-icon">🔒</span>
                      )}
                    </div>
                  </button>

                  {/* Level Tooltip Info Card */}
                  <div className={`node-floating-card ${isUnlocked ? "card-unlocked" : "card-locked"}`}>
                    <div className="card-header-row">
                      <span className="level-order-pill">Level {lvl.order}</span>
                      <span className={`tier-badge badge-${(lvl.difficulty || "easy").toLowerCase()}`}>
                        {lvl.tier}
                      </span>
                    </div>

                    <h4 className="quest-node-title">{lvl.title}</h4>
                    <p className="quest-node-preview">{lvl.problem_statement}</p>
                    
                    <div className="quest-node-footer">
                      <span className="node-xp">⚡ +{lvl.xp_reward} XP</span>
                      {isCompleted ? (
                        <button className="btn-node replay-btn" onClick={() => onSelectLevel(lvl.id)}>
                          Replay 🔄
                        </button>
                      ) : isUnlocked ? (
                        <button className="btn-node play-btn" onClick={() => onSelectLevel(lvl.id)}>
                          Play Quest ⚔️
                        </button>
                      ) : (
                        <span className="locked-text">Locked 🔒</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
