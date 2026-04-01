# aiagents

Claude-assisted molecular dynamics workflow for CHARMM on SLURM.

## What this repository does
- Validates input files and configuration
- Renders CHARMM input files from Jinja2 templates
- Submits jobs to SLURM or mock SLURM
- Tracks workflow state in SQLite
- Parses CHARMM output
- Applies simple convergence checks
- Uses LangGraph for stateful orchestration
- Allows optional LLM interpretation on the login node only

## Quick start
1. Create and activate the conda environment
2. Fill in `.env`
3. Fill in cluster-specific values in `config.yaml`
4. Add your real system files to `data/inputs/`
5. Run a dry run:
   `python -m md_agent.cli --config config.yaml --dry-run`
6. Run mock mode:
   `MOCK_SLURM=1 python -m md_agent.cli --config config.yaml`
7. Run a real stage:
   `python -m md_agent.cli --config config.yaml --stage minimize`

