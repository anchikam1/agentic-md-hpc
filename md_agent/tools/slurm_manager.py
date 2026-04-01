from __future__ import annotations
import os
import re
import subprocess
from pathlib import Path
from md_agent.config import AppConfig

def build_slurm_script(cfg: AppConfig, stage: str, input_file: str, output_file: str, script_path: str) -> str:
    partition = cfg.hpc.gpu_partition if cfg.hpc.use_gpu else cfg.hpc.partition
    lines = [
        "#!/usr/bin/env bash",
        f"#SBATCH --job-name={cfg.md.system_name}_{stage}",
        f"#SBATCH --account={cfg.hpc.account}",
        f"#SBATCH --partition={partition}",
        f"#SBATCH --nodes={cfg.hpc.nodes}",
        f"#SBATCH --ntasks={cfg.hpc.ntasks}",
        f"#SBATCH --cpus-per-task={cfg.hpc.cpus_per_task}",
        f"#SBATCH --mem={cfg.hpc.mem}",
        f"#SBATCH --time={cfg.hpc.time_limit}",
        f"#SBATCH --output={output_file}.slurm.out",
        f"#SBATCH --error={output_file}.slurm.err",
        "",
        "set -euo pipefail",
        f"module load {cfg.hpc.charmm_module}",
    ]
    if cfg.hpc.use_gpu and cfg.hpc.cuda_module:
        lines.append(f"module load {cfg.hpc.cuda_module}")
    lines += [
        f"{cfg.hpc.charmm_binary} < {input_file} > {output_file}"
    ]
    Path(script_path).write_text("\n".join(lines) + "\n", encoding="utf-8")
    return script_path

def submit_slurm(script_path: str) -> str:
    if os.environ.get("MOCK_SLURM", "0") == "1":
        return "MOCK12345"
    result = subprocess.run(["sbatch", script_path], capture_output=True, text=True, check=True)
    match = re.search(r"(\d+)", result.stdout)
    if not match:
        raise RuntimeError(f"Could not parse job id from sbatch output: {result.stdout}")
    return match.group(1)

def query_job_state(job_id: str) -> str:
    if os.environ.get("MOCK_SLURM", "0") == "1":
        return "COMPLETED"
    result = subprocess.run(["sacct", "-j", job_id, "--format=State", "--noheader"], capture_output=True, text=True)
    output = result.stdout.strip().split()
    return output[0] if output else "UNKNOWN"

