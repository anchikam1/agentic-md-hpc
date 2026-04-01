#!/usr/bin/env bash
#SBATCH --job-name=defensin_dimer_production
#SBATCH --account=odu
#SBATCH --partition=main
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=8
#SBATCH --mem=32G
#SBATCH --time=48:00:00
#SBATCH --output=/home/amanukya/aiagents/data/outputs/production/production.out.slurm.out
#SBATCH --error=/home/amanukya/aiagents/data/outputs/production/production.out.slurm.err

set -euo pipefail
module load charmm-mpi/49
crun.charmm-mpi < /home/amanukya/aiagents/data/outputs/production/production.inp > /home/amanukya/aiagents/data/outputs/production/production.out
