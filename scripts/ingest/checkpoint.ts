import fs from "node:fs/promises";
import path from "node:path";

export interface CheckpointState {
  subject: string;
  repository: string;
  cursor: string | null;
  acceptedIds: string[];
  rejectedIds: string[];
  remainingTarget: number;
  timestamp: string;
  importerVersion: string;
}

export async function loadCheckpoint(dir: string): Promise<CheckpointState | null> {
  const file = path.join(dir, "latest.json");
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as CheckpointState;
  } catch {
    return null;
  }
}

export async function saveCheckpoint(dir: string, state: CheckpointState): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, "latest.json");
  const temp = `${file}.tmp`;
  await fs.writeFile(temp, JSON.stringify(state, null, 2), "utf8");
  await fs.rename(temp, file);
}
