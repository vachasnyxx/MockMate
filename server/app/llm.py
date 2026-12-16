import json
import os
import re
import time

import httpx

API_BASE = "https://generativelanguage.googleapis.com/v1beta/models"
FALLBACK_MODELS = ["gemini-3.1-flash-lite", "gemini-flash-lite-latest", "gemini-3-flash-preview", "gemini-3.5-flash"]
DEFAULT_MODEL = "gemini-3.1-flash-lite"


class LLMError(Exception):
    """Raised when the AI provider fails; message is safe to show to the user."""


def _models():
    primary = (os.getenv("GEMINI_MODEL") or DEFAULT_MODEL).strip()
    out = []
    for m in [primary] + FALLBACK_MODELS:
        if m and m not in out:
            out.append(m)
    return out


def _extract_json(text: str):
    t = text.strip()
    t = re.sub(r"^```(?:json)?\s*", "", t)
    t = re.sub(r"\s*```$", "", t)
    try:
        return json.loads(t)
    except Exception:
        pass
    start, end = t.find("{"), t.rfind("}")
    if start != -1 and end > start:
        try:
            return json.loads(t[start : end + 1])
        except Exception:
            pass
    raise LLMError("The AI returned an unreadable response. Please try again.")


def _error_message(response: httpx.Response) -> str:
    try:
        return ((response.json() or {}).get("error") or {}).get("message") or ""
    except Exception:
        return ""


def generate_json(prompt: str, *, system: str | None = None, temperature: float = 0.6):
    key = (os.getenv("GEMINI_API_KEY") or "").strip()
    if not key:
        raise LLMError(
            "AI is not configured yet. Add your GEMINI_API_KEY to server/.env and restart the server."
        )

    body = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": temperature,
            "responseMimeType": "application/json",
        },
    }
    if system:
        body["systemInstruction"] = {"parts": [{"text": system}]}

    last_error = "AI service is unavailable right now. Please try again."
    for model in _models():
        for attempt in range(2):
            try:
                r = httpx.post(
                    f"{API_BASE}/{model}:generateContent",
                    params={"key": key},
                    json=body,
                    timeout=80,
                )
            except httpx.TimeoutException:
                raise LLMError("The AI took too long to respond. Please try again.")
            except httpx.HTTPError:
                raise LLMError("Could not reach the AI service. Check your internet connection and retry.")

            if r.status_code == 200:
                data = r.json()
                candidates = data.get("candidates") or []
                if not candidates:
                    reason = (data.get("promptFeedback") or {}).get("blockReason")
                    raise LLMError(
                        "The AI could not answer this request" + (f" ({reason})." if reason else ".")
                    )
                parts = (candidates[0].get("content") or {}).get("parts") or []
                text = "".join(p.get("text", "") for p in parts)
                if not text.strip():
                    raise LLMError("The AI returned an empty response. Please try again.")
                return _extract_json(text)

            detail = _error_message(r)

            if r.status_code == 404:
                last_error = "The configured Gemini model is not available."
                break  # try next model

            if r.status_code in (429, 500, 502, 503) and attempt == 0:
                time.sleep(1.6)
                continue

            if r.status_code == 429:
                raise LLMError("Gemini rate limit reached. Wait a few seconds and try again.")

            if r.status_code in (400, 403):
                low = detail.lower()
                if any(k in low for k in ("api key", "api_key", "permission", "credential", "unauthenticated")):
                    raise LLMError(
                        "Your Gemini API key looks invalid. Double-check GEMINI_API_KEY in server/.env."
                    )
                last_error = detail or "The AI request was rejected."
                break

            last_error = detail or f"AI service error ({r.status_code})."
            break

    raise LLMError(last_error)
