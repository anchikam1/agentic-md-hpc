#!/usr/bin/env bash
#SBATCH --job-name=defensin_dimer_nvt_equil
#SBATCH --account=odu
#SBATCH --partition=main
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=8
#SBATCH --mem=32G
#SBATCH --time=48:00:00
#SBATCH --output=/home/amanukya/aiagents/data/outputs/nvt_equil/nvt_equil.out.slurm.out
#SBATCH --error=/home/amanukya/aiagents/data/outputs/nvt_equil/nvt_equil.out.slurm.err

set -euo pipefail
module load charmm-mpi/49
crun.charmm-mpi < /home/amanukya/aiagents/data/outputs/nvt_equil/nvt_equil.inp > /home/amanukya/aiagents/data/outputs/nvt_equil/nvt_equil.out
