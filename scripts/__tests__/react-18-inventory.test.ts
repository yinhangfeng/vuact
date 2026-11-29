import { mkdirSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  inventoryDirectory,
  inventorySource,
  inventoryTestFile,
} from '../react-18-tests/inventory.js';

const temporaryRoots: string[] = [];

function createTemporaryDirectory(name: string) {
  const directory = join(
    tmpdir(),
    `vuact-${name}-${process.pid}-${temporaryRoots.length}`
  );
  rmSync(directory, { recursive: true, force: true });
  mkdirSync(directory, { recursive: true });
  temporaryRoots.push(directory);
  return directory;
}

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

describe('React 18 test inventory', () => {
  it('extracts nested cases and their registration forms', () => {
    const inventory = inventorySource(
      `
        describe('outer', () => {
          it('runs', () => {});
          it.skip('hard skip', () => {});
          it.skipIf(flag)('conditional skip', () => {});
          it.skipIf(flag, 'invalid skip', () => {});
          test('static title', () => {});
          test(prefix + name, () => {});
        });
      `,
      'fixture.tsx'
    );

    expect(inventory.cases).toMatchObject([
      { fullName: 'outer > runs', registration: 'run', dynamic: false },
      { fullName: 'outer > hard skip', registration: 'skip', dynamic: false },
      {
        fullName: 'outer > conditional skip',
        registration: 'skip-if',
        dynamic: false,
      },
      {
        fullName: 'outer > invalid skip',
        registration: 'invalid-registration',
        dynamic: false,
      },
      { fullName: 'outer > static title', registration: 'run', dynamic: false },
      { fullName: 'outer > <dynamic>', registration: 'run', dynamic: true },
    ]);
  });

  it('recognizes disabled suites, todo cases, and each groups', () => {
    const inventory = inventorySource(
      `
        xdescribe('disabled', () => {
          xit('case', () => {});
          it('inherited skip', () => {});
        });
        test.todo('later');
        describe.each(values)('row %s', value => {
          it('works', () => value);
        });
      `,
      'fixture.ts'
    );

    expect(inventory.cases).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          fullName: 'disabled > case',
          registration: 'skip',
        }),
        expect.objectContaining({
          fullName: 'disabled > inherited skip',
          registration: 'skip',
        }),
        expect.objectContaining({
          fullName: 'later',
          registration: 'todo',
        }),
        expect.objectContaining({ dynamic: true }),
      ])
    );
  });

  it('reads test files recursively and reports empty files', () => {
    const root = createTemporaryDirectory('react-18-inventory');
    mkdirSync(join(root, 'nested'), { recursive: true });
    writeFileSync(join(root, 'one.js'), `it('one', () => {});`);
    writeFileSync(join(root, 'nested', 'empty.tsx'), `export {};`);

    expect(inventoryTestFile(join(root, 'one.js')).hasCases).toBe(true);
    expect(
      inventoryDirectory(root).map(({ file, hasCases }) => ({ file, hasCases }))
    ).toEqual([
      { file: 'nested/empty.tsx', hasCases: false },
      { file: 'one.js', hasCases: true },
    ]);
  });

  it('has no invalid skipIf registrations in the adapted React 18 suites', () => {
    const directories = [
      'packages/vuact/src/__tests__/react-18',
      'packages/vuact/src/__tests__/react-reconciler-18',
      'packages/vuact-dom/src/__tests__/react-dom-18',
    ];
    const invalid = directories.flatMap((directory) =>
      inventoryDirectory(directory).flatMap((file) =>
        file.invalidRegistrations.map((testCase) => ({
          file: file.file,
          line: testCase.line,
        }))
      )
    );

    expect(invalid).toEqual([]);
  });
});
