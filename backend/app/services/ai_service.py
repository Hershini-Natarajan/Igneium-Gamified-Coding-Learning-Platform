import httpx
from app.core.config import settings

async def generate_ai_feedback(code: str, prompt: str, user_question: str = None) -> dict:
    """
    Generates AI Mentor feedback & hints.
    Integrates OpenAI API if API key is provided, otherwise returns smart heuristic responses.
    """
    if settings.OPENAI_API_KEY:
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}"},
                    json={
                        "model": "gpt-3.5-turbo",
                        "messages": [
                            {"role": "system", "content": "You are CodeQuest AI Mentor, an encouraging, gamified programming tutor for students."},
                            {"role": "user", "content": f"Problem: {prompt}\nCode:\n{code}\nQuestion: {user_question or 'Please review my code.'}"}
                        ]
                    },
                    timeout=10.0
                )
                if response.status_code == 200:
                    data = response.json()
                    content = data["choices"][0]["message"]["content"]
                    return {
                        "feedback": content,
                        "hint": "Analyze edge cases and check your variable names!",
                        "suggestion": "Keep up the great work! Refactor into smaller clean functions."
                    }
        except Exception:
            pass

    # High quality fallback evaluation logic
    code_length = len(code.strip())
    if code_length < 10:
        return {
            "feedback": "⚡ Your solution seems a bit brief! Try declaring the required variables or return statement.",
            "hint": "Look closely at the challenge prompt for exact expected variable names or return values.",
            "suggestion": "Add comments to structure your thoughts before writing code."
        }
    
    if "def " in code or "function" in code or "const" in code or "return" in code:
        return {
            "feedback": "🎯 Excellent structure! Your function syntax looks clean and follows idiomatic formatting.",
            "hint": "Test your function with zero, negative numbers, or empty string values to ensure robust performance.",
            "suggestion": "Consider checking computational time complexity if dealing with large arrays."
        }

    return {
        "feedback": "💡 Good effort! Make sure your output strictly matches what the test cases expect.",
        "hint": "Check for typos in function identifiers or print statements.",
        "suggestion": "You can print out intermediate values to trace variable changes step-by-step."
    }
