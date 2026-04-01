from pathlib import Path
import os
from md_agent.workflow import run_workflow

def test_dry_run_smoke():
    os.environ["MOCK_SLURM"] = "1"
    root = Path(__file__).resolve().parents[1]
    cfg = root / "config.yaml"
    result = run_workflow(str(cfg), stage="minimize", dry_run=True)
    assert result["status"] in {"SUCCEEDED", "DRY_RUN_COMPLETE"}

def test_templates_exist():
    root = Path(__file__).resolve().parents[1]
    for name in ["minimize.inp.j2", "heating.inp.j2", "nvt_equil.inp.j2", "npt_equil.inp.j2", "production.inp.j2", "production_imm1.inp.j2"]:
        assert (root / "templates" / name).exists()

