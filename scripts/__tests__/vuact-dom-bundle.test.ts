import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { runCommand } from '../js-framework-benchmark/process';

const packageRoot = join(process.cwd(), 'packages/vuact-dom');

describe('vuact-dom production bundle', () => {
  beforeAll(async () => {
    await runCommand('pnpm', ['--filter', 'vuact-dom', 'build'], {});
  }, 30_000);

  it('does not bundle ReactDOM into the form-status shared chunk', async () => {
    const dist = join(packageRoot, 'dist');
    const chunks = (await readdir(dist)).filter(
      (file) => file.startsWith('use-form-status-') && file.endsWith('.js')
    );

    expect(chunks).toHaveLength(1);
    const source = await readFile(join(dist, chunks[0]!), 'utf8');
    expect(Buffer.byteLength(source)).toBeLessThan(5_000);
    expect(source).not.toContain('@license React');
    expect(source).not.toContain('react-dom.production');
  });
});
