from __future__ import annotations
import os
from tenacity import retry, stop_after_attempt, wait_exponential
from anthropic import Anthropic

class LLMClient:
    def __init__(self, model: str | None = None):
        api_key = os.environ.get("ANTHROPIC_API_KEY")
        self.client = Anthropic(api_key=api_key) if api_key else None
        self.model = model or os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-4-5")

    @retry(stop=stop_after_attempt(4), wait=wait_exponential(multiplier=2, min=2, max=20))
    def summarize(self, prompt: str, max_tokens: int = 1200) -> str:
        if not self.client:
            return "LLM disabled or ANTHROPIC_API_KEY missing."
        resp = self.client.messages.create(
            model=self.model,
            max_tokens=max_tokens,
            messages=[{"role": "user", "content": prompt}],
        )
        pieces = []
        for item in resp.content:
            if getattr(item, "type", None) == "text":
                pieces.append(item.text)
        return "\n".join(pieces).strip()

