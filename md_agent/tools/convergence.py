from __future__ import annotations
import statistics

def assess_convergence(parser_summary: dict, energy_std_window: int, energy_std_max: float, grms_max: float) -> dict:
    energies = parser_summary.get("energies", [])
    grms_values = parser_summary.get("grms_values", [])

    energy_ok = True
    grms_ok = True
    energy_std = None
    if len(energies) >= energy_std_window:
        tail = energies[-energy_std_window:]
        energy_std = statistics.pstdev(tail)
        energy_ok = energy_std <= energy_std_max

    if grms_values:
        grms_ok = grms_values[-1] <= grms_max

    return {
        "energy_std": energy_std,
        "energy_ok": energy_ok,
        "grms_ok": grms_ok,
        "converged": energy_ok and grms_ok,
    }

