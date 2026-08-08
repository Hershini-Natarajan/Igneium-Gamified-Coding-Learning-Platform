import React from "react";

export default function LevelCompleteModal({ xp, levelTitle, onClose, onNextLevel }) {
  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-trophy">🏆</div>
        <div>
          <h2 style={{ color: "#ffffff", fontSize: "1.5rem", marginBottom: "0.25rem" }}>Quest Accomplished!</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem" }}>You conquered {levelTitle}</p>
        </div>

        <div style={{ display: "flex", gap: "1rem", width: "100%", justifyContent: "center" }}>
          <div className="stat-pill xp" style={{ padding: "0.6rem 1.25rem", fontSize: "1rem" }}>
            <span>⚡</span> +{xp} XP
          </div>
          <div className="stat-pill gems" style={{ padding: "0.6rem 1.25rem", fontSize: "1rem" }}>
            <span>💎</span> +10 Gems
          </div>
        </div>

        <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={onNextLevel}>
          Continue to Next Level ➡️
        </button>
      </div>
    </div>
  );
}
