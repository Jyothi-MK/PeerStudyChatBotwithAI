import requests

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "mistral"  # fast + good for study help


def generate_ai_response(
    user_input: str,
    room_id: int,
    previous_messages: list[str]
) -> str:
    """
    Generate AI response using Ollama (local LLM).
    Triggered only when student types /ai
    """

    # Take last 10 messages for context
    context = "\n".join(previous_messages[-10:])

    prompt = f"""
You are a helpful study assistant.
Explain concepts step by step.
Do not directly give final answers unless necessary.

Student question:
{user_input}

Previous discussion context:
{context}
"""

    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False
    }

    try:
        response = requests.post(OLLAMA_URL, json=payload, timeout=120)
        response.raise_for_status()

        data = response.json()
        return data.get("response", "").strip()

    except Exception as e:
        print("Ollama error:", e)
        return "Sorry, I couldn't generate a response at this time."
