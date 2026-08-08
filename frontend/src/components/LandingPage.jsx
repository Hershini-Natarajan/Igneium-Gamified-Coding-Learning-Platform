import React from "react";

export default function LandingPage({ onStartPlay }) {
  return (
    <div className="landing-container">
      {/* Background ambient glow effects */}
      <div className="landing-glow glow-1" />
      <div className="landing-glow glow-2" />

      {/* Landing Header */}
      <header className="landing-nav">
        <div className="nav-brand">
          <div className="brand-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.9 6.91a2.12 2.12 0 0 1-3-3l6.91-6.9a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          </div>
          <span>CodeQuest</span>
        </div>
        
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <button className="btn-secondary" onClick={onStartPlay}>View Realm Map</button>
          <button className="play-btn-hero" onClick={onStartPlay}>
            <span>PLAY NOW</span> ⚡
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="landing-hero">
        <div className="hero-badge">
          <span>✨ Gamified Python Learning Platform</span>
        </div>

        <h1 className="hero-title">
          Master Python Through <br />
          <span className="hero-gradient-text">Interactive Realm Quests</span>
        </h1>

        <p className="hero-description">
          Defeat the Bug King, solve progressive coding challenges from Basic to Advanced, 
          earn XP & Gems, and level up with instant guidance from your AI Wizard Mentor.
        </p>

        <div className="hero-actions">
          <button className="play-btn-main" onClick={onStartPlay}>
            <div className="play-icon-circle">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            <span>PLAY CODEQUEST</span>
          </button>
        </div>

        {/* Feature Cards Grid */}
        <div className="features-grid">
          <div className="glass-panel feature-card">
            <div className="feature-icon">🗺️</div>
            <h3>Progressive Realm Map</h3>
            <p>Unlock levels sequentially as you master Python concepts from Basic syntax to Advanced functions.</p>
          </div>

          <div className="glass-panel feature-card">
            <div className="feature-icon">💻</div>
            <h3>Live Interactive IDE</h3>
            <p>Write, run, and submit code with instant output feedback and real-time performance metrics.</p>
          </div>

          <div className="glass-panel feature-card">
            <div className="feature-icon">🧙‍♂️</div>
            <h3>AI Wizard Mentor</h3>
            <p>Stuck on a bug? Get personalized hints and encouraging advice without giving away the answer.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
