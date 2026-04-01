from __future__ import annotations
from pathlib import Path
from typing import List
import os
import yaml
from pydantic import BaseModel, Field

class PathsConfig(BaseModel):
    input_dir: str
    output_dir: str
    checkpoint_dir: str
    analysis_dir: str
    report_dir: str
    log_dir: str
    state_db: str
    templates_dir: str

class InputsConfig(BaseModel):
    psf_file: str
    pdb_file: str
    topology_files: List[str]
    parameter_files: List[str]

class HPCConfig(BaseModel):
    account: str
    partition: str
    gpu_partition: str
    use_gpu: bool = False
    nodes: int = 1
    ntasks: int = 1
    cpus_per_task: int = 8
    mem: str = "32G"
    time_limit: str = "04:00:00"
    charmm_module: str
    cuda_module: str | None = None
    charmm_binary: str = "charmm"
    email: str

class MDConfig(BaseModel):
    system_name: str
    temperature_k: float
    timestep_ps: float
    minimization_steps: int
    heating_steps: int
    nvt_steps: int
    npt_steps: int
    production_steps: int
    restart_write_freq: int
    coord_save_freq: int
    vel_save_freq: int
    ensemble: str = Field(pattern="^(explicit|imm1)$")
    stages: List[str]

class LLMConfig(BaseModel):
    enabled: bool = True
    max_tokens: int = 1200
    retry_attempts: int = 4
    retry_initial_seconds: int = 2
    allow_human_review: bool = True

class ThresholdConfig(BaseModel):
    energy_std_window: int = 20
    energy_std_max: float = 5.0
    grms_max: float = 0.1
    max_stage_retries: int = 2
    circuit_breaker_failures: int = 4

class AppConfig(BaseModel):
    project_name: str
    base_dir: str
    paths: PathsConfig
    inputs: InputsConfig
    hpc: HPCConfig
    md: MDConfig
    llm: LLMConfig
    thresholds: ThresholdConfig

    def resolve(self, path_text: str) -> Path:
        expanded = os.path.expandvars(path_text)
        p = Path(expanded)
        if p.is_absolute():
            return p
        return Path(self.base_dir) / p

def load_config(config_path: str) -> AppConfig:
    with open(config_path, "r", encoding="utf-8") as fh:
        raw = yaml.safe_load(fh)
    if "$USER" in raw.get("base_dir", ""):
        raw["base_dir"] = raw["base_dir"].replace("$USER", os.environ.get("USER", "user"))
    return AppConfig(**raw)

