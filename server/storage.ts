import fs from 'node:fs/promises';
import path from 'node:path';
import type { CareerOSState } from '../src/types.ts';
import { INITIAL_CAREEROS_STATE } from '../src/data/seed.ts';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STATE_FILE = path.resolve(DATA_DIR, 'careeros-state.json');

function cloneSeed(): CareerOSState {
  return JSON.parse(JSON.stringify(INITIAL_CAREEROS_STATE)) as CareerOSState;
}

export async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function readCareerOSState(): Promise<CareerOSState> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(STATE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as CareerOSState;
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof parsed.activeStudentId === 'string' &&
      parsed.workspaces &&
      typeof parsed.workspaces === 'object' &&
      Object.keys(parsed.workspaces).length > 0
    ) {
      return parsed;
    }
  } catch {
    // Initialize with seeded student workspace if file doesn't exist yet
  }
  const initial = cloneSeed();
  await writeCareerOSState(initial);
  return initial;
}

export async function writeCareerOSState(nextState: CareerOSState): Promise<CareerOSState> {
  await ensureDataDir();
  const safeIdRegex = /^[a-zA-Z0-9_-]{1,64}$/;
  if (!safeIdRegex.test(nextState.activeStudentId)) {
    throw new Error('Invalid activeStudentId format');
  }
  if (!nextState.workspaces || typeof nextState.workspaces !== 'object') {
    throw new Error('Invalid workspaces payload');
  }
  const serialized = JSON.stringify(nextState, null, 2);
  const tmpFile = path.resolve(DATA_DIR, `careeros-state.${Date.now()}.tmp`);
  await fs.writeFile(tmpFile, serialized, 'utf8');
  await fs.rename(tmpFile, STATE_FILE);
  return nextState;
}

export async function resetCareerOSState(): Promise<CareerOSState> {
  const initial = cloneSeed();
  return writeCareerOSState(initial);
}
