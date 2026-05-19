#!/usr/bin/env bash
#SBATCH --job-name=defensin_dimer_npt_equil
#SBATCH --account=odu
#SBATCH --partition=main
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=8
#SBATCH --mem=32G
#SBATCH --time=48:00:00
#SBATCH --output=/home/amanukya/aiagents/data/outputs/npt_equil/npt_equil.out.slurm.out
#SBATCH --error=/home/amanukya/aiagents/data/outputs/npt_equil/npt_equil.out.slurm.err

set -euo pipefail
module load charmm-mpi/49

# Explicit engine launch for CHARMM on this cluster
srun crun.charmm-mpi charmm -i /home/amanukya/aiagents/data/outputs/npt_equil/npt_equil.inp -o /home/amanukya/aiagents/data/outputs/npt_equil/npt_equil.out
