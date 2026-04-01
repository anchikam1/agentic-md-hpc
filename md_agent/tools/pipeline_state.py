from __future__ import annotations
import sqlite3
from pathlib import Path
from datetime import datetime

SCHEMA = '''
CREATE TABLE IF NOT EXISTS pipeline_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    stage TEXT NOT NULL,
    status TEXT NOT NULL,
    job_id TEXT,
    run_dir TEXT,
    input_file TEXT,
    output_file TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
'''

def init_db(db_path: str) -> None:
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db_path)
    conn.execute(SCHEMA)
    conn.commit()
    conn.close()

def upsert_stage(db_path: str, stage: str, status: str, job_id: str | None, run_dir: str, input_file: str, output_file: str) -> None:
    now = datetime.utcnow().isoformat()
    conn = sqlite3.connect(db_path)
    cur = conn.execute("SELECT id FROM pipeline_runs WHERE stage = ? ORDER BY id DESC LIMIT 1", (stage,))
    row = cur.fetchone()
    if row:
        conn.execute(
            "UPDATE pipeline_runs SET status=?, job_id=?, run_dir=?, input_file=?, output_file=?, updated_at=? WHERE id=?",
            (status, job_id, run_dir, input_file, output_file, now, row[0]),
        )
    else:
        conn.execute(
            "INSERT INTO pipeline_runs(stage, status, job_id, run_dir, input_file, output_file, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (stage, status, job_id, run_dir, input_file, output_file, now, now),
        )
    conn.commit()
    conn.close()

