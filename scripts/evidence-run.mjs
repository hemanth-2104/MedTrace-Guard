import {mkdir, mkdtemp, realpath} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {PROJECT_ROOT} from './local-files.mjs';

// Every invocation gets a fresh directory, even two runs in the same millisecond.
export async function createEvidenceRun(kind, root = resolve(PROJECT_ROOT, 'evidence')) {
  if (!/^[a-z][a-z0-9-]*$/.test(kind)) throw new Error('Invalid evidence run name.');
  await mkdir(root, {recursive: true});
  const directory = await realpath(root);
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  return mkdtemp(join(directory, `${kind}-${timestamp}-`));
}

export function median(values) {
  if (!values.length || values.some(value => !Number.isFinite(value))) {
    throw new Error('Median requires finite measurements.');
  }
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
