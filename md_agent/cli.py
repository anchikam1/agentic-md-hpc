from __future__ import annotations
import argparse
from pprint import pprint
from md_agent.workflow import run_workflow

def main():
    parser = argparse.ArgumentParser(description="Claude-assisted MD workflow")
    parser.add_argument("--config", required=True, help="Path to config.yaml")
    parser.add_argument("--stage", default=None, help="Optional single starting stage")
    parser.add_argument("--dry-run", action="store_true", help="Render and validate but do not submit")
    args = parser.parse_args()

    result = run_workflow(args.config, stage=args.stage, dry_run=args.dry_run)
    pprint(result)

if __name__ == "__main__":
    main()

