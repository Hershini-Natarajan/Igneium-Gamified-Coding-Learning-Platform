import React from "react";

export default function CodeEditorPanel({ 
  code, 
  onChangeCode, 
  onSubmitCode, 
  onAskMentor, 
  onResetCode,
  isSubmitting,
  isConsultingAi
}) {
  const lineCount = code.split("\n").length;
  const lineNumbers = Array.from({ length: Math.max(lineCount, 12) }, (_, i) => i + 1);

  return (
    <div className="glass-panel editor-panel">
      <div className="editor-header">
        <div className="tab-group">
          <div className="editor-tab active">
            <span>🐍</span> main.py
          </div>
        </div>
        <div className="editor-controls">
          <span className="lang-pill">Python 3.10</span>
          <button className="btn-secondary" onClick={onResetCode} style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem" }}>
            🔄 Reset
          </button>
        </div>
      </div>

      <div className="editor-body">
        <div className="line-numbers">
          {lineNumbers.map((n) => (
            <div key={n}>{n}</div>
          ))}
        </div>
        <textarea
          className="code-textarea"
          value={code}
          onChange={(e) => onChangeCode(e.target.value)}
          spellCheck="false"
        />
      </div>

      <div className="editor-footer">
        <button 
          className="btn-secondary"
          onClick={onResetCode}
        >
          Reset Draft
        </button>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button 
            className="btn-ai"
            onClick={onAskMentor}
            disabled={isConsultingAi}
          >
            <span>🧙‍♂️</span> {isConsultingAi ? "Summoning AI..." : "Ask AI Mentor"}
          </button>
          
          <button 
            className="btn-primary"
            onClick={onSubmitCode}
            disabled={isSubmitting}
          >
            <span>⚡</span> {isSubmitting ? "Running..." : "Submit Quest"}
          </button>
        </div>
      </div>
    </div>
  );
}
