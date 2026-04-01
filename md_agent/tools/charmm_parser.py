from __future__ import annotations
import re
from pathlib import Path

ENERGY_PATTERN = re.compile(r"ENER ENR:\s+(-?\d+\.\d+)")
GRMS_PATTERN = re.compile(r"GRMS\s*=\s*([0-9Ee+\-.]+)")
NORMAL_TERMINATION_PATTERNS = ["NORMAL TERMINATION", "CPU TIME", "CHARMM>    stop"]

def parse_charmm_output(output_file: str) -> dict:
    path = Path(output_file)
    if not path.exists():
        return {"exists": False, "terminated_normally": False, "energies": [], "grms_values": [], "errors": ["Output file not found"]}

    text = path.read_text(errors="ignore")
    energies = [float(x) for x in ENERGY_PATTERN.findall(text)]
    grms_values = [float(x) for x in GRMS_PATTERN.findall(text)]
    terminated_normally = any(pat in text for pat in NORMAL_TERMINATION_PATTERNS)

    errors = []
    lowered = text.lower()
    for marker in ["segmentation fault", "cannot open", "bomlev", "error in", "abnormal termination"]:
        if marker in lowered:
            errors.append(marker)

    return {
        "exists": True,
        "terminated_normally": terminated_normally,
        "energies": energies,
        "grms_values": grms_values,
        "errors": errors,
        "last_energy": energies[-1] if energies else None,
        "last_grms": grms_values[-1] if grms_values else None,
    }

