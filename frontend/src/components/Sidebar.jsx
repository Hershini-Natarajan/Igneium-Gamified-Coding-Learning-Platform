import React, { useState } from "react";

export default function Sidebar({ 
  levels, 
  activeLevelId, 
  unlockedLevels = [], 
  completedLevels = [], 
  onSelectLevel,
  onReturnToMap
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-header">
        {!collapsed && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <span className="sidebar-title">Python Kingdom</span>
            <button 
              onClick={onReturnToMap}
              style={{ background: "transparent", color: "#818cf8", fontSize: "0.75rem", textAlign: "left", fontWeight: "600" }}
            >
              🗺️ Open Quest Map
            </button>
          </div>
        )}
        <button 
          onClick={() => setCollapsed(!collapsed)} 
          style={{ background: "transparent", color: "var(--text-muted)", padding: "0.25rem", borderRadius: "6px" }}
          title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {collapsed ? "➡️" : "⬅️"}
        </button>
      </div>

      {!collapsed && (
        <div className="level-list">
          {levels.map((lvl) => {
            const isUnlocked = unlockedLevels.includes(lvl.id);
            const isCompleted = completedLevels.includes(lvl.id);
            const isActive = activeLevelId === lvl.id;

            return (
              <button
                key={lvl.id}
                className={`level-item ${isActive ? "active" : ""} ${!isUnlocked ? "locked-item" : ""}`}
                onClick={() => isUnlocked && onSelectLevel(lvl.id)}
                disabled={!isUnlocked}
                style={{ opacity: isUnlocked ? 1 : 0.45, cursor: isUnlocked ? "pointer" : "not-allowed" }}
              >
                <div className="level-item-info">
                  <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                    <span className="level-num">Level {lvl.order}</span>
                    {isCompleted && <span style={{ fontSize: "0.75rem" }}>✅</span>}
                    {!isUnlocked && <span style={{ fontSize: "0.75rem" }}>🔒</span>}
                  </div>
                  <span className="level-item-title">{lvl.title}</span>
                </div>
                <span className={`level-badge badge-${lvl.difficulty.toLowerCase()}`}>
                  {lvl.difficulty}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </aside>
  );
}
