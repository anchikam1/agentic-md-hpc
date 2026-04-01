from typing import TypedDict, Optional, List, Dict, Any


class WorkflowState(TypedDict, total=False):
    config_path: str
    stage: str
    dry_run: bool
    retry_count: int
    messages: List[str]
    status: str
    run_dir: str
    input_file: str
    output_file: str
    slurm_script: str
    slurm_job_id: Optional[str]
    parser_summary: Dict[str, Any]
    decision: str
    requires_human_review: bool

