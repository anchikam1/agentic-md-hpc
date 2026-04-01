from __future__ import annotations
from pathlib import Path
from md_agent.config import AppConfig

def validate_config_placeholders(cfg: AppConfig) -> list[str]:
    errors = []
    placeholder_markers = ["<<WARNING:"]
    for field_name in ["base_dir"]:
        val = getattr(cfg, field_name)
        if any(m in str(val) for m in placeholder_markers):
            errors.append(f"Unresolved placeholder in {field_name}: {val}")
    hpc_values = [cfg.hpc.account, cfg.hpc.partition, cfg.hpc.charmm_module, cfg.hpc.charmm_binary, cfg.hpc.email]
    if any("<<WARNING:" in str(v) for v in hpc_values):
        errors.append("One or more hpc fields still contain <<WARNING: ...>> placeholders.")
    return errors

def validate_inputs(cfg: AppConfig, require_real_inputs: bool = False) -> list[str]:
    errors = []
    files_to_check = [cfg.inputs.psf_file, cfg.inputs.pdb_file, *cfg.inputs.topology_files, *cfg.inputs.parameter_files]
    for rel in files_to_check:
        p = cfg.resolve(rel)
        if require_real_inputs and not p.exists():
            errors.append(f"Missing required input file: {p}")
    return errors

def ensure_directories(cfg: AppConfig) -> None:
    dirs = [
        cfg.resolve(cfg.paths.input_dir),
        cfg.resolve(cfg.paths.output_dir),
        cfg.resolve(cfg.paths.checkpoint_dir),
        cfg.resolve(cfg.paths.analysis_dir),
        cfg.resolve(cfg.paths.report_dir),
        cfg.resolve(cfg.paths.log_dir),
    ]
    for d in dirs:
        Path(d).mkdir(parents=True, exist_ok=True)


