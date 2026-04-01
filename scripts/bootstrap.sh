#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="${1:-$HOME/aiagents}"
cd "$PROJECT_ROOT"

mkdir -p logs data/inputs data/outputs data/checkpoints data/analysis data/reports templates scripts md_agent/tools tests
touch .env .env.example .gitignore config.yaml requirements.txt README.md

echo "Scaffold checked at: $PROJECT_ROOT"

