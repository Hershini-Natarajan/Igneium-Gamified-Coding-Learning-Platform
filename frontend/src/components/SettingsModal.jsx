import React, { useState, useEffect } from "react";
import API from "../services/api";

export default function SettingsModal({ onClose, onQuestionsRefreshed }) {
  const [apiKey, setApiKey] = useState(localStorage.getItem("gemini_api_key") || "");
  const [status, setStatus] = useState({ configured: false, loading: true });
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    try {
      const res = await API.get("/api/settings/gemini-key");
      setStatus({ configured: res.data.configured, loading: false });
    } catch (err) {
      setStatus({ configured: false, loading: false });
    }
  };

  const handleSaveKey = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage("");
    try {
      if (apiKey.trim()) {
        localStorage.setItem("gemini_api_key", apiKey.trim());
        await API.post("/api/settings/gemini-key", { api_key: apiKey.trim() });
        setMessage("✅ Gemini API key saved successfully!");
        setStatus({ configured: true, loading: false });
      } else {
        localStorage.removeItem("gemini_api_key");
        setMessage("ℹ️ Cleared custom API key. Using default fallback generator.");
        setStatus({ configured: false, loading: false });
      }
    } catch (err) {
      setMessage("⚠️ Failed to update key on server, stored locally.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleForceRefresh = async () => {
    setIsRefreshing(true);
    setMessage("");
    try {
      const res = await API.post("/api/levels/refresh");
      setMessage("✨ Fresh questions generated via Gemini API!");
      if (onQuestionsRefreshed) {
        onQuestionsRefreshed(res.data);
      }
    } catch (err) {
      setMessage("⚠️ Error generating fresh questions. Check API Key.");
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "520px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h3 style={{ color: "#ffffff", margin: 0, fontSize: "1.3rem" }}>
            ⚙️ Gemini AI & Game Settings
          </h3>
          <button className="btn-secondary" onClick={onClose} style={{ padding: "0.2rem 0.6rem" }}>
            ✖
          </button>
        </div>

        <div style={{ marginBottom: "1.2rem", background: "rgba(255, 255, 255, 0.05)", padding: "1rem", borderRadius: "12px", border: "1px solid rgba(255, 255, 255, 0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
            <span style={{ color: "#e2e8f0", fontWeight: "600" }}>Gemini API Status:</span>
            <span className={`badge ${status.configured ? "badge-easy" : "badge-hard"}`}>
              {status.configured ? "🟢 Active & Ready" : "🟡 Offline / Using Smart Fallback"}
            </span>
          </div>
          <p style={{ color: "#94a3b8", fontSize: "0.85rem", margin: 0 }}>
            Gemini API automatically creates brand new, non-repeating Python coding challenges every time you play or reload the website.
          </p>
        </div>

        <form onSubmit={handleSaveKey} style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", color: "#cbd5e1", fontSize: "0.9rem", marginBottom: "0.5rem", fontWeight: "500" }}>
            Enter your Gemini API Key (Optional):
          </label>
          <input 
            type="password"
            className="search-input"
            style={{ width: "100%", padding: "0.75rem 1rem", marginBottom: "0.75rem", background: "#0f172a", border: "1px solid #334155", color: "#fff", borderRadius: "8px" }}
            placeholder="AIzaSy..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button type="submit" className="btn-primary" disabled={isSaving} style={{ flex: 1 }}>
              {isSaving ? "Saving..." : "💾 Save API Key"}
            </button>
            {apiKey && (
              <button 
                type="button" 
                className="btn-secondary" 
                onClick={() => { setApiKey(""); localStorage.removeItem("gemini_api_key"); }}
              >
                Clear
              </button>
            )}
          </div>
        </form>

        <div style={{ paddingTop: "0.5rem", borderTop: "1px solid rgba(255, 255, 255, 0.1)" }}>
          <button 
            type="button" 
            className="btn-secondary" 
            onClick={handleForceRefresh}
            disabled={isRefreshing}
            style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}
          >
            {isRefreshing ? "⚡ Generating via Gemini..." : "🎲 Generate Fresh Non-Repeating Questions Now"}
          </button>
        </div>

        {message && (
          <div style={{ marginTop: "1rem", padding: "0.6rem 1rem", borderRadius: "8px", background: "rgba(16, 185, 129, 0.15)", color: "#34d399", fontSize: "0.85rem", textAlign: "center" }}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}
