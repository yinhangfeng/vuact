import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const repoRoot = join(import.meta.dirname, '../../..');
const MACHINE_PATH_RE =
  /^(?:\/home\/|\/Users\/|\/root\/|\/mnt\/[a-z]\/|[A-Za-z]:\\)/;
const PORT_ARTIFACT_RE = /^ports\/[^/]+\/\.vuact-port\/(.+)\.json$/;

/**
 * 只检查进 git 的端口产物：其他工具链测试会在 ports/ 下临时造端口目录，
 * 那些临时产物不在提交范围，也不要求可移植。
 */
function listTrackedPortArtifacts() {
  try {
    const output = execFileSync('git', ['ls-files', '-z', '--', 'ports'], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    return output
      .split('\0')
      .filter((filePath) => PORT_ARTIFACT_RE.test(filePath));
  } catch {
    return null;
  }
}

const trackedArtifacts = listTrackedPortArtifacts();
const trackedMetaPaths = (trackedArtifacts ?? []).filter(
  (filePath) => PORT_ARTIFACT_RE.exec(filePath)?.[1] === 'meta'
);

test('ports/*/.vuact-port/meta.json 的 filePath 必须相对端口目录', () => {
  const offenders = [];
  if (trackedArtifacts) {
    // 保证守卫真的覆盖到了端口产物，避免正则失效后静默通过
    expect(trackedMetaPaths.length).toBeGreaterThan(0);
  }
  for (const metaPath of trackedMetaPaths) {
    const meta = JSON.parse(readFileSync(join(repoRoot, metaPath), 'utf8'));
    const recordedPaths = [
      ...(meta.components ?? []).map((item) => item.filePath),
      ...(meta.reexports ?? []).map((item) => item.filePath),
    ].filter(Boolean);
    for (const recordedPath of recordedPaths) {
      if (recordedPath.startsWith('/') || MACHINE_PATH_RE.test(recordedPath)) {
        offenders.push(`${metaPath}: ${recordedPath}`);
      }
    }
  }
  expect(offenders).toEqual([]);
});

test('ports/*/.vuact-port 下进 git 的 JSON 产物不得包含本机绝对路径', () => {
  const offenders = [];
  for (const artifactPath of trackedArtifacts ?? []) {
    if (artifactPath.endsWith('/meta.json')) {
      continue;
    }
    const text = readFileSync(join(repoRoot, artifactPath), 'utf8');
    for (const match of text.matchAll(
      /"[^"]*?\/(?:home|Users|root)\/[^"]*"/g
    )) {
      offenders.push(`${artifactPath}: ${match[0]}`);
    }
  }
  expect(offenders).toEqual([]);
});
