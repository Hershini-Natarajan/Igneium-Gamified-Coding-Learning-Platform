import os
import json
import random
import sqlite3
from fastapi import FastAPI, HTTPException, Header, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

try:
    import google.generativeai as genai
    HAS_GEMINI_LIB = True
except ImportError:
    HAS_GEMINI_LIB = False

app = FastAPI(title="CodeQuest API with Dynamic Gemini Questions", version="3.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_FILE = "codequest.db"
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()
    
    # Progress Table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS user_progress (
            user_id INTEGER PRIMARY KEY DEFAULT 1,
            unlocked_levels TEXT DEFAULT '[1]',
            completed_levels TEXT DEFAULT '[]',
            current_level_id INTEGER DEFAULT 1,
            xp INTEGER DEFAULT 1250,
            gems INTEGER DEFAULT 450,
            streak INTEGER DEFAULT 5
        )
    """)

    # Dynamic Questions Cache
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS dynamic_questions (
            level_id INTEGER PRIMARY KEY,
            title TEXT,
            tier TEXT,
            difficulty TEXT,
            problem_statement TEXT,
            starter_code TEXT,
            expected_output TEXT,
            xp_reward INTEGER,
            hint TEXT
        )
    """)

    # Question History Table (Prevents Repetition)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS question_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            level_id INTEGER,
            title TEXT,
            problem_statement TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # App Settings (Stores user API Key if set via UI)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS app_settings (
            key_name TEXT PRIMARY KEY,
            key_value TEXT
        )
    """)

    # Seed Initial User Progress if missing
    cursor.execute("SELECT COUNT(*) FROM user_progress WHERE user_id = 1")
    if cursor.fetchone()[0] == 0:
        cursor.execute("""
            INSERT INTO user_progress (user_id, unlocked_levels, completed_levels, current_level_id, xp, gems, streak)
            VALUES (1, '[1]', '[]', 1, 1250, 450, 5)
        """)

    conn.commit()
    conn.close()

init_db()

def get_effective_gemini_key(user_provided_key: Optional[str] = None) -> str:
    if user_provided_key and user_provided_key.strip():
        return user_provided_key.strip()
    
    # Check DB settings
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT key_value FROM app_settings WHERE key_name = 'gemini_api_key'")
    row = cursor.fetchone()
    conn.close()
    if row and row["key_value"]:
        return row["key_value"]
    
    return GEMINI_API_KEY

class SubmissionRequest(BaseModel):
    level_id: int
    code: str

class AIMentorRequest(BaseModel):
    code: str
    problem_statement: str

class GeminiKeyRequest(BaseModel):
    api_key: str

# Dynamic Question Fallbacks with Random Variations
FALLBACK_VARIATIONS = {
    1: [
        {"title": "The Awakening Spell", "tier": "Basic", "difficulty": "Easy", "problem_statement": "Write a Python script that outputs 'Hello, Realm!' to break the silence spell.", "starter_code": 'print("Hello, Realm!")', "expected_output": "Hello, Realm!", "xp_reward": 100, "hint": "Use print(...) function with exact text."},
        {"title": "Summoning Lights", "tier": "Basic", "difficulty": "Easy", "problem_statement": "Print 'Light of Code' to illuminate the dark wizard portal.", "starter_code": 'print("Light of Code")', "expected_output": "Light of Code", "xp_reward": 100, "hint": "Use double quotes inside print."},
        {"title": "The Secret Password", "tier": "Basic", "difficulty": "Easy", "problem_statement": "Print 'Open Sesame 2026' to unlock the ancient kingdom gates.", "starter_code": 'print("Open Sesame 2026")', "expected_output": "Open Sesame 2026", "xp_reward": 100, "hint": "Check spelling and capitalization."}
    ],
    2: [
        {"title": "The Variable Vault", "tier": "Basic", "difficulty": "Easy", "problem_statement": "Create a variable `mana = 250` and print `mana`.", "starter_code": "mana = 250\nprint(mana)", "expected_output": "250", "xp_reward": 120, "hint": "Assign 250 to variable mana and print it."},
        {"title": "Crystal Shards", "tier": "Basic", "difficulty": "Easy", "problem_statement": "Create a variable `crystals = 42` and print `crystals`.", "starter_code": "crystals = 42\nprint(crystals)", "expected_output": "42", "xp_reward": 120, "hint": "Set crystals = 42 then print(crystals)."},
        {"title": "Gold Stash", "tier": "Basic", "difficulty": "Easy", "problem_statement": "Create a variable `gold = 999` and print `gold`.", "starter_code": "gold = 999\nprint(gold)", "expected_output": "999", "xp_reward": 120, "hint": "Assign gold = 999 and print."}
    ],
    3: [
        {"title": "The Loop Citadel", "tier": "Intermediate", "difficulty": "Medium", "problem_statement": "Use a Python for loop to print numbers from 1 to 5 (inclusive).", "starter_code": "for i in range(1, 6):\n    print(i)", "expected_output": "1", "xp_reward": 150, "hint": "Use range(1, 6) in Python loop."},
        {"title": "Countdown Spell", "tier": "Intermediate", "difficulty": "Medium", "problem_statement": "Use a range loop to print numbers 3, 2, 1 on separate lines.", "starter_code": "for i in range(3, 0, -1):\n    print(i)", "expected_output": "3", "xp_reward": 150, "hint": "use range(3, 0, -1) to count down."},
        {"title": "Echo Spells", "tier": "Intermediate", "difficulty": "Medium", "problem_statement": "Print 'Spell Cast' 3 times using a for loop.", "starter_code": 'for i in range(3):\n    print("Spell Cast")', "expected_output": "Spell Cast", "xp_reward": 150, "hint": "Loop range(3) and print string."}
    ],
    4: [
        {"title": "The List Labyrinth", "tier": "Intermediate", "difficulty": "Medium", "problem_statement": "Create a list `spells = ['Fire', 'Ice', 'Lightning']` and print `spells[0]`.", "starter_code": 'spells = ["Fire", "Ice", "Lightning"]\nprint(spells[0])', "expected_output": "Fire", "xp_reward": 180, "hint": "First element is indexed at 0."},
        {"title": "Potions Inventory", "tier": "Intermediate", "difficulty": "Medium", "problem_statement": "Create a list `potions = ['Health', 'Mana', 'Stamina']` and print `potions[1]`.", "starter_code": 'potions = ["Health", "Mana", "Stamina"]\nprint(potions[1])', "expected_output": "Mana", "xp_reward": 180, "hint": "Second element is at index 1."},
        {"title": "Weapon Armory", "tier": "Intermediate", "difficulty": "Medium", "problem_statement": "Create a list `weapons = ['Sword', 'Shield', 'Bow']` and print `len(weapons)`.", "starter_code": 'weapons = ["Sword", "Shield", "Bow"]\nprint(len(weapons))', "expected_output": "3", "xp_reward": 180, "hint": "Use len() function on the list."}
    ],
    5: [
        {"title": "The Function Sanctuary", "tier": "Advanced", "difficulty": "Hard", "problem_statement": "Define a function `cast_magic()` that prints 'Magic Cast!'. Call `cast_magic()`.", "starter_code": 'def cast_magic():\n    print("Magic Cast!")\n\ncast_magic()', "expected_output": "Magic Cast!", "xp_reward": 250, "hint": "Define function with def cast_magic(): and call it."},
        {"title": "Hero Greeting Function", "tier": "Advanced", "difficulty": "Hard", "problem_statement": "Define a function `greet(name)` that prints 'Welcome ' + name. Call `greet('Wizard')`.", "starter_code": 'def greet(name):\n    print("Welcome " + name)\n\ngreet("Wizard")', "expected_output": "Welcome Wizard", "xp_reward": 250, "hint": "Concatenate string inside greet function."},
        {"title": "Power Multiplier", "tier": "Advanced", "difficulty": "Hard", "problem_statement": "Define a function `double_mana(m)` that returns `m * 2`. Print `double_mana(50)`.", "starter_code": 'def double_mana(m):\n    return m * 2\n\nprint(double_mana(50))', "expected_output": "100", "xp_reward": 250, "hint": "Return double value and print the function call."}
    ]
}

def generate_level_via_gemini(level_id: int, api_key: str, used_titles: list) -> Optional[dict]:
    if not HAS_GEMINI_LIB or not api_key:
        return None
    
    try:
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("gemini-1.5-flash")
        
        tier = "Basic" if level_id <= 2 else "Intermediate" if level_id <= 4 else "Advanced"
        difficulty = "Easy" if level_id <= 2 else "Medium" if level_id <= 4 else "Hard"
        
        exclude_str = ", ".join([f"'{t}'" for t in used_titles]) if used_titles else "None"
        
        prompt = f"""
        You are a gamified Python programming question generator for CodeQuest.
        Generate a FRESH, UNIQUE Python coding puzzle for Level {level_id}.
        
        Rules:
        - Tier: {tier}
        - Difficulty: {difficulty}
        - Topic must be suitable for Level {level_id} Python learner.
        - ABSOLUTELY NO REPETITION! Do NOT use any of these past titles/topics: [{exclude_str}].
        - Must have a fantasy/sci-fi gaming quest title and story.
        - starter_code should be valid Python code with clean comments.
        - expected_output must be a single deterministic text string printed by correct code.
        
        Return strictly raw JSON format without markdown code fences:
        {{
            "title": "Unique Quest Title",
            "tier": "{tier}",
            "difficulty": "{difficulty}",
            "problem_statement": "Quest story and task instructions...",
            "starter_code": "# Starter code\\n...",
            "expected_output": "Expected printed string",
            "xp_reward": {100 + (level_id * 30)},
            "hint": "Constructive hint for student"
        }}
        """
        
        response = model.generate_content(prompt)
        raw_text = response.text.strip()
        if raw_text.startswith("```json"):
            raw_text = raw_text[7:]
        if raw_text.startswith("```"):
            raw_text = raw_text[3:]
        if raw_text.endswith("```"):
            raw_text = raw_text[:-3]
        
        data = json.loads(raw_text.strip())
        data["id"] = level_id
        data["order"] = level_id
        return data
    except Exception as e:
        print(f"Gemini API generation fallback due to: {e}")
        return None

@app.get("/")
def root():
    return {"message": "CodeQuest API with Gemini Non-repeating Question Generator"}

@app.get("/api/settings/gemini-key")
def get_gemini_status(x_gemini_key: Optional[str] = Header(None)):
    key = get_effective_gemini_key(x_gemini_key)
    has_key = bool(key and len(key) > 5)
    return {
        "configured": has_key,
        "source": "header/user" if x_gemini_key else ("database/env" if has_key else "none")
    }

@app.post("/api/settings/gemini-key")
def set_gemini_key(payload: GeminiKeyRequest):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT OR REPLACE INTO app_settings (key_name, key_value)
        VALUES ('gemini_api_key', ?)
    """, (payload.api_key.strip(),))
    conn.commit()
    conn.close()
    return {"message": "Gemini API key saved successfully!", "configured": True}

@app.get("/api/user/progress")
def get_progress():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT unlocked_levels, completed_levels, current_level_id, xp, gems, streak FROM user_progress WHERE user_id = 1")
    row = cursor.fetchone()
    conn.close()

    if not row:
        return {
            "unlocked_levels": [1],
            "completed_levels": [],
            "current_level_id": 1,
            "xp": 1250, "gems": 450, "streak": 5
        }

    return {
        "unlocked_levels": json.loads(row["unlocked_levels"]),
        "completed_levels": json.loads(row["completed_levels"]),
        "current_level_id": row["current_level_id"],
        "xp": row["xp"],
        "gems": row["gems"],
        "streak": row["streak"]
    }

@app.post("/api/user/progress/complete/{level_id}")
def complete_level(level_id: int):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT unlocked_levels, completed_levels, xp, gems FROM user_progress WHERE user_id = 1")
    row = cursor.fetchone()
    
    unlocked = json.loads(row["unlocked_levels"]) if row else [1]
    completed = json.loads(row["completed_levels"]) if row else []
    xp = row["xp"] if row else 1250
    gems = row["gems"] if row else 450

    if level_id not in completed:
        completed.append(level_id)
        xp += 100 + (level_id * 20)
        gems += 15

    next_level = level_id + 1
    if next_level <= 5 and next_level not in unlocked:
        unlocked.append(next_level)

    cursor.execute("""
        UPDATE user_progress 
        SET unlocked_levels = ?, completed_levels = ?, current_level_id = ?, xp = ?, gems = ?
        WHERE user_id = 1
    """, (json.dumps(unlocked), json.dumps(completed), next_level, xp, gems))

    conn.commit()
    conn.close()

    return {
        "unlocked_levels": unlocked,
        "completed_levels": completed,
        "current_level_id": next_level,
        "xp": xp,
        "gems": gems
    }

@app.get("/api/levels/dynamic/all")
def get_all_dynamic_levels(x_gemini_key: Optional[str] = Header(None), refresh: bool = False):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT title FROM question_history")
    used_titles = [r["title"] for r in cursor.fetchall()]
    
    api_key = get_effective_gemini_key(x_gemini_key)
    levels_data = []

    for level_id in range(1, 6):
        data = None
        
        if not refresh:
            cursor.execute("""
                SELECT title, tier, difficulty, problem_statement, starter_code, expected_output, xp_reward, hint
                FROM dynamic_questions WHERE level_id = ?
            """, (level_id,))
            row = cursor.fetchone()
            if row:
                data = {
                    "id": level_id,
                    "order": level_id,
                    "title": row["title"],
                    "tier": row["tier"],
                    "difficulty": row["difficulty"],
                    "problem_statement": row["problem_statement"],
                    "starter_code": row["starter_code"],
                    "expected_output": row["expected_output"],
                    "xp_reward": row["xp_reward"],
                    "hint": row["hint"]
                }

        if not data and api_key:
            data = generate_level_via_gemini(level_id, api_key, used_titles)

        if not data:
            options = FALLBACK_VARIATIONS.get(level_id, FALLBACK_VARIATIONS[1])
            unused_options = [opt for opt in options if opt["title"] not in used_titles]
            selected = random.choice(unused_options if unused_options else options)
            data = {
                "id": level_id,
                "order": level_id,
                "title": selected["title"],
                "tier": selected["tier"],
                "difficulty": selected["difficulty"],
                "problem_statement": selected["problem_statement"],
                "starter_code": selected["starter_code"],
                "expected_output": selected["expected_output"],
                "xp_reward": selected["xp_reward"],
                "hint": selected.get("hint", "Verify your print statement matches expected output.")
            }

        cursor.execute("""
            INSERT OR REPLACE INTO dynamic_questions 
            (level_id, title, tier, difficulty, problem_statement, starter_code, expected_output, xp_reward, hint)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (level_id, data["title"], data["tier"], data["difficulty"], data["problem_statement"], data["starter_code"], data["expected_output"], data["xp_reward"], data.get("hint", "")))

        cursor.execute("INSERT INTO question_history (level_id, title, problem_statement) VALUES (?, ?, ?)",
                       (level_id, data["title"], data["problem_statement"]))
        
        used_titles.append(data["title"])
        levels_data.append(data)

    conn.commit()
    conn.close()
    return levels_data

@app.post("/api/levels/refresh")
def refresh_all_questions(x_gemini_key: Optional[str] = Header(None)):
    return get_all_dynamic_levels(x_gemini_key=x_gemini_key, refresh=True)

@app.post("/submissions")
def submit_code(payload: SubmissionRequest):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT expected_output, xp_reward FROM dynamic_questions WHERE level_id = ?", (payload.level_id,))
    row = cursor.fetchone()
    conn.close()

    expected = row["expected_output"] if row else "Hello, Realm!"
    xp_reward = row["xp_reward"] if row else 100

    user_code_stripped = payload.code.strip()
    passed = expected in user_code_stripped
    msg = "Quest Restored! You have mastered this realm challenge." if passed else f"The Bug King defeated your code. Make sure output matches '{expected}'!"
    
    return {"passed": passed, "message": msg, "xp_earned": xp_reward if passed else 0}

@app.post("/ai-mentor/review")
def ai_mentor_review(payload: AIMentorRequest, x_gemini_key: Optional[str] = Header(None)):
    api_key = get_effective_gemini_key(x_gemini_key)
    
    if api_key and HAS_GEMINI_LIB:
        try:
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel("gemini-1.5-flash")
            prompt = f"Problem: {payload.problem_statement}\nUser Code:\n{payload.code}\nProvide a 2-sentence helpful hint without giving away the exact solution."
            res = model.generate_content(prompt)
            return {
                "mentor_title": "Grand Wizard Gemini AI",
                "hint": res.text.strip(),
                "encouragement": "Every bug fixed makes you a stronger wizard!"
            }
        except Exception as e:
            print(f"AI Mentor fallback: {e}")

    return {
        "mentor_title": "Grand Wizard Mentor",
        "hint": "Check syntax and ensure your Python script prints the exact expected output string.",
        "encouragement": "Don't give up! Every bug fixed makes you a stronger wizard."
    }
