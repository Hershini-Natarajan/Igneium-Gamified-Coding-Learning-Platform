import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import CodeEditorPanel from "./components/CodeEditorPanel";
import FeedbackTerminalPanel from "./components/FeedbackTerminalPanel";
import LevelCompleteModal from "./components/LevelCompleteModal";
import LandingPage from "./components/LandingPage";
import LevelMap from "./components/LevelMap";
import SettingsModal from "./components/SettingsModal";
import API from "./services/api";
import "./App.css";

const FALLBACK_DEFAULT_LEVELS = [
  {
    id: 1, order: 1, tier: "Basic", title: "The Awakening Spell", difficulty: "Easy",
    problem_statement: "Write a Python script that outputs 'Hello, CodeQuest!' to break Bug King's dark spell.",
    starter_code: `print("Hello, CodeQuest!")`, expected_output: "Hello, CodeQuest!", xp_reward: 100,
    hint: "Use print statement with exact text."
  },
  {
    id: 2, order: 2, tier: "Basic", title: "The Variable Vault", difficulty: "Easy",
    problem_statement: "Create a variable named `mana` and assign it the value `100`. Then print `mana`.",
    starter_code: `mana = 100\nprint(mana)`, expected_output: "100", xp_reward: 120,
    hint: "Assign 100 to mana and print it."
  },
  {
    id: 3, order: 3, tier: "Intermediate", title: "The Loop Citadel", difficulty: "Medium",
    problem_statement: "Summon a repeating spell using a Python for loop. Print numbers from 1 to 5 (inclusive).",
    starter_code: `for i in range(1, 6):\n    print(i)`, expected_output: "1", xp_reward: 150,
    hint: "Use range(1, 6) in your loop."
  },
  {
    id: 4, order: 4, tier: "Intermediate", title: "The List Labyrinth", difficulty: "Medium",
    problem_statement: "Create a list `spells = ['Fire', 'Ice', 'Lightning']` and print the first element `spells[0]`.",
    starter_code: `spells = ["Fire", "Ice", "Lightning"]\nprint(spells[0])`, expected_output: "Fire", xp_reward: 180,
    hint: "First element is indexed at 0."
  },
  {
    id: 5, order: 5, tier: "Advanced", title: "The Function Sanctuary", difficulty: "Hard",
    problem_statement: "Construct a reusable spell function named 'cast_magic' that prints 'Magic Cast!' when executed.",
    starter_code: `def cast_magic():\n    print("Magic Cast!")\n\ncast_magic()`, expected_output: "Magic Cast!", xp_reward: 250,
    hint: "Define function def cast_magic(): and call it."
  }
];

export default function App() {
  // Navigation screen state: 'landing' | 'map' | 'workspace'
  const [currentScreen, setCurrentScreen] = useState("landing");

  // Dynamic Levels state loaded via Gemini / Backend API
  const [levels, setLevels] = useState(FALLBACK_DEFAULT_LEVELS);
  const [isLoadingLevels, setIsLoadingLevels] = useState(false);

  // Progression & Stats state
  const [unlockedLevels, setUnlockedLevels] = useState([1]);
  const [completedLevels, setCompletedLevels] = useState([]);
  const [userStats, setUserStats] = useState({
    xp: 1250,
    gems: 450,
    streak: 5
  });

  const [activeLevelId, setActiveLevelId] = useState(1);
  const currentLevel = levels.find((l) => l.id === activeLevelId) || levels[0] || FALLBACK_DEFAULT_LEVELS[0];

  const [code, setCode] = useState(currentLevel.starter_code);
  const [result, setResult] = useState(null);
  const [aiHint, setAiHint] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConsultingAi, setIsConsultingAi] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Initial Load: Sync User Progress and Fetch Fresh Gemini Questions
  useEffect(() => {
    fetchUserProgress();
    fetchDynamicLevels(false);
  }, []);

  // Sync starter code when switching levels
  useEffect(() => {
    if (currentLevel) {
      setCode(currentLevel.starter_code);
      setResult(null);
      setAiHint(null);
    }
  }, [activeLevelId, levels]);

  const fetchUserProgress = async () => {
    try {
      const res = await API.get("/api/user/progress");
      if (res.data) {
        setUnlockedLevels(res.data.unlocked_levels || [1]);
        setCompletedLevels(res.data.completed_levels || []);
        setActiveLevelId(res.data.current_level_id || 1);
        setUserStats({
          xp: res.data.xp || 1250,
          gems: res.data.gems || 450,
          streak: res.data.streak || 5
        });
      }
    } catch (err) {
      console.warn("Using offline user progress state.");
    }
  };

  const fetchDynamicLevels = async (forceRefresh = false) => {
    setIsLoadingLevels(true);
    try {
      const url = forceRefresh ? "/api/levels/refresh" : "/api/levels/dynamic/all";
      const res = forceRefresh ? await API.post(url) : await API.get(url);
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        setLevels(res.data);
      }
    } catch (err) {
      console.warn("Using fallback dynamic levels.");
    } finally {
      setIsLoadingLevels(false);
    }
  };

  const handleLaunchLevel = (levelId) => {
    if (unlockedLevels.includes(levelId)) {
      setActiveLevelId(levelId);
      setCurrentScreen("workspace");
    }
  };

  const handleSubmitCode = async () => {
    setIsSubmitting(true);
    try {
      const res = await API.post("/submissions", { 
        level_id: activeLevelId, 
        code 
      });
      setResult(res.data);

      if (res.data.passed) {
        await syncLevelVictory();
      }
    } catch (err) {
      // Offline / Fallback evaluation
      const passed = code.includes(currentLevel.expected_output);
      const resData = {
        passed,
        message: passed 
          ? "Quest Restored! You broken the Bug King's spell." 
          : `The Bug King defeated your code. Make sure your output matches '${currentLevel.expected_output}'!`,
        xp_earned: passed ? currentLevel.xp_reward : 0
      };
      setResult(resData);

      if (passed) {
        await syncLevelVictory();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const syncLevelVictory = async () => {
    // 1. Local state update
    setUserStats((prev) => ({
      ...prev,
      xp: prev.xp + currentLevel.xp_reward,
      gems: prev.gems + 15
    }));

    if (!completedLevels.includes(activeLevelId)) {
      setCompletedLevels((prev) => [...prev, activeLevelId]);
    }

    const nextLevelId = activeLevelId + 1;
    if (nextLevelId <= levels.length && !unlockedLevels.includes(nextLevelId)) {
      setUnlockedLevels((prev) => [...prev, nextLevelId]);
    }

    // 2. Persist backend progress
    try {
      const res = await API.post(`/api/user/progress/complete/${activeLevelId}`);
      if (res.data) {
        setUnlockedLevels(res.data.unlocked_levels);
        setCompletedLevels(res.data.completed_levels);
        setUserStats((prev) => ({
          ...prev,
          xp: res.data.xp,
          gems: res.data.gems
        }));
      }
    } catch (e) {
      console.warn("Backend state sync skipped.");
    }

    setShowModal(true);
  };

  const handleAskMentor = async () => {
    setIsConsultingAi(true);
    try {
      const res = await API.post("/ai-mentor/review", {
        code,
        problem_statement: currentLevel.problem_statement,
      });
      setAiHint(res.data);
    } catch (err) {
      setAiHint({
        mentor_title: "Grand Wizard AI Mentor",
        hint: currentLevel.hint || (code.includes("print") 
          ? "Your syntax looks promising! Ensure your printed string matches the exact target output."
          : "Remember to use the print(...) function in Python to display output."),
        encouragement: "Every bug fixed makes you a stronger wizard of code!"
      });
    } finally {
      setIsConsultingAi(false);
    }
  };

  const handleResetCode = () => {
    setCode(currentLevel.starter_code);
    setResult(null);
  };

  const handleNextLevel = () => {
    setShowModal(false);
    const nextId = activeLevelId + 1;
    if (nextId <= levels.length) {
      setActiveLevelId(nextId);
      // Auto-switch to map view so avatar travels along path to next level node!
      setCurrentScreen("map");
    } else {
      setCurrentScreen("map");
    }
  };

  // Render current screen view
  if (currentScreen === "landing") {
    return <LandingPage onStartPlay={() => setCurrentScreen("map")} />;
  }

  if (currentScreen === "map") {
    return (
      <>
        <LevelMap 
          levels={levels}
          unlockedLevels={unlockedLevels}
          completedLevels={completedLevels}
          activeLevelId={activeLevelId}
          userStats={userStats}
          onSelectLevel={handleLaunchLevel}
          onBackToLanding={() => setCurrentScreen("landing")}
          onOpenSettings={() => setShowSettings(true)}
          onRefreshQuestions={() => fetchDynamicLevels(true)}
          isLoadingQuestions={isLoadingLevels}
        />
        {showSettings && (
          <SettingsModal 
            onClose={() => setShowSettings(false)}
            onQuestionsRefreshed={(newLevels) => setLevels(newLevels)}
          />
        )}
      </>
    );
  }

  return (
    <div className="app-container">
      <Navbar 
        userStats={userStats} 
        currentLevel={currentLevel}
        onReturnToMap={() => setCurrentScreen("map")}
        onOpenSettings={() => setShowSettings(true)}
        onRefreshQuestions={() => fetchDynamicLevels(true)}
        isLoadingQuestions={isLoadingLevels}
      />

      <main className="main-workspace">
        <Sidebar 
          levels={levels} 
          activeLevelId={activeLevelId}
          unlockedLevels={unlockedLevels}
          completedLevels={completedLevels} 
          onSelectLevel={setActiveLevelId}
          onReturnToMap={() => setCurrentScreen("map")} 
        />

        <div className="workspace-content">
          {/* Left Split Pane: Instructions & IDE */}
          <div className="left-pane">
            <div className="glass-panel instructions-panel" style={{ flex: "0 0 auto", maxHeight: "40%" }}>
              <div className="quest-title-row">
                <h2 className="quest-title">Level {currentLevel.order}: {currentLevel.title}</h2>
                <span className="xp-tag">+{currentLevel.xp_reward} XP</span>
              </div>
              <p className="quest-desc">{currentLevel.problem_statement}</p>
              <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
                <span className={`level-badge badge-${(currentLevel.difficulty || "easy").toLowerCase()}`}>
                  Tier: {currentLevel.tier} ({currentLevel.difficulty})
                </span>
                <span className="level-badge" style={{ background: "rgba(139, 92, 246, 0.2)", color: "#c084fc", borderColor: "rgba(139, 92, 246, 0.4)" }}>
                  ✨ Gemini AI Powered Question
                </span>
              </div>
            </div>

            <CodeEditorPanel 
              code={code}
              onChangeCode={setCode}
              onSubmitCode={handleSubmitCode}
              onAskMentor={handleAskMentor}
              onResetCode={handleResetCode}
              isSubmitting={isSubmitting}
              isConsultingAi={isConsultingAi}
            />
          </div>

          {/* Right Split Pane: Terminal Output & AI Insights */}
          <div className="right-pane">
            <FeedbackTerminalPanel 
              result={result}
              aiHint={aiHint}
              level={currentLevel}
            />
          </div>
        </div>
      </main>

      {showModal && (
        <LevelCompleteModal 
          xp={currentLevel.xp_reward}
          levelTitle={currentLevel.title}
          onClose={() => setShowModal(false)}
          onNextLevel={handleNextLevel}
        />
      )}

      {showSettings && (
        <SettingsModal 
          onClose={() => setShowSettings(false)}
          onQuestionsRefreshed={(newLevels) => setLevels(newLevels)}
        />
      )}
    </div>
  );
}
