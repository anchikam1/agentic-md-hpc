from __future__ import annotations
from pathlib import Path
import json

def save_checkpoint(checkpoint_dir: str, stage: str, payload: dict) -> str:
    path = Path(checkpoint_dir) / f"{stage}.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return str(path)

def load_checkpoint(checkpoint_dir: str, stage: str) -> dict | None:
    path = Path(checkpoint_dir) / f"{stage}.json"
    if not path.exists():
        return None
    return json.loads(path.read_text(encoding="utf-8"))

