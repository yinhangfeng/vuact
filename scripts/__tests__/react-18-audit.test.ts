import { mkdirSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { auditReact18Alignment } from '../react-18-tests/audit.js';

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

function write(root: string, file: string, source: string) {
  const target = join(root, file);
  mkdirSync(join(target, '..'), { recursive: true });
  writeFileSync(target, source);
}

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

describe('React 18 alignment audit', () => {
  it('fails completeness for unmapped cases and invalid registrations', () => {
    const upstreamRoot = createTemporaryDirectory('audit-upstream');
    const localRoot = createTemporaryDirectory('audit-local');
    write(
      upstreamRoot,
      'One-test.js',
      `it('mapped', () => {}); it('excluded', () => {});`
    );
    write(upstreamRoot, 'Missing-test.js', `it('missing', () => {});`);
    write(
      localRoot,
      'One-test.ts',
      `it('mapped', () => {}); it.skipIf(flag, 'bad', () => {});`
    );

    const result = auditReact18Alignment({
      groups: [
        {
          upstreamPackage: 'fixture',
          upstreamDirectory: upstreamRoot,
          localDirectory: localRoot,
        },
      ],
      fileExclusions: [
        {
          upstream: 'fixture/One-test.js',
          caseNames: ['excluded'],
          status: 'excluded',
          reason: 'fixture exclusion',
        },
      ],
      caseOverrides: [],
    });

    expect(result.summary).toMatchObject({
      upstreamFiles: 2,
      localFiles: 1,
      upstreamCases: 3,
      mappedCases: 1,
      excludedCases: 1,
      unclassifiedCases: 1,
      invalidRegistrations: 1,
    });
    expect(result.complete).toBe(false);
  });

  it('passes when every upstream case is mapped or classified', () => {
    const upstreamRoot = createTemporaryDirectory('complete-upstream');
    const localRoot = createTemporaryDirectory('complete-local');
    write(
      upstreamRoot,
      'One-test.js',
      `it('mapped', () => {}); it('excluded', () => {});`
    );
    write(localRoot, 'One-test.tsx', `it('mapped', () => {});`);

    const result = auditReact18Alignment({
      groups: [
        {
          upstreamPackage: 'fixture',
          upstreamDirectory: upstreamRoot,
          localDirectory: localRoot,
        },
      ],
      fileExclusions: [
        {
          upstream: 'fixture/One-test.js',
          caseNames: ['excluded'],
          status: 'excluded',
          reason: 'fixture exclusion',
        },
      ],
      caseOverrides: [],
    });

    expect(result.complete).toBe(true);
    expect(result.summary.unclassifiedCases).toBe(0);
    expect(result.summary.invalidRegistrations).toBe(0);
  });

  it('fails completeness when the local adaptation adds an unmatched case', () => {
    const upstreamRoot = createTemporaryDirectory('local-extra-upstream');
    const localRoot = createTemporaryDirectory('local-extra-local');
    write(upstreamRoot, 'One-test.js', `it('mapped', () => {});`);
    write(
      localRoot,
      'One-test.tsx',
      `it('mapped', () => {}); it('local only', () => {});`
    );

    const result = auditReact18Alignment({
      groups: [
        {
          upstreamPackage: 'fixture',
          upstreamDirectory: upstreamRoot,
          localDirectory: localRoot,
        },
      ],
      fileExclusions: [],
      caseOverrides: [],
    });

    expect(result.summary).toMatchObject({
      mappedCases: 1,
      unclassifiedCases: 0,
      unclassifiedFiles: 0,
      localExtraCases: 1,
    });
    expect(result.complete).toBe(false);
  });

  it('keeps an explicit case classification when the local case exists', () => {
    const upstreamRoot = createTemporaryDirectory('classified-upstream');
    const localRoot = createTemporaryDirectory('classified-local');
    write(upstreamRoot, 'One-test.js', `it('known gap', () => {});`);
    write(localRoot, 'One-test.tsx', `it.skip('known gap', () => {});`);

    const result = auditReact18Alignment({
      groups: [
        {
          upstreamPackage: 'fixture',
          upstreamDirectory: upstreamRoot,
          localDirectory: localRoot,
        },
      ],
      fileExclusions: [
        {
          upstream: 'fixture/One-test.js',
          caseNames: ['known gap'],
          status: 'public-behavior-fail',
          reason: 'Known public gap.',
        },
      ],
      caseOverrides: [],
    });

    expect(result.cases[0]).toMatchObject({
      status: 'public-behavior-fail',
      structuralStatus: 'mapped',
      reason: 'Known public gap.',
    });
    expect(result.summary.mappedCases).toBe(1);
    expect(result.complete).toBe(true);
  });

  it('matches repeated dynamic definitions by occurrence instead of reusing one local case', () => {
    const upstreamRoot = createTemporaryDirectory('repeated-upstream');
    const localRoot = createTemporaryDirectory('repeated-local');
    write(
      upstreamRoot,
      'One-test.js',
      `test.each(first)('row %s', () => {}); test.each(second)('row %s', () => {});`
    );
    write(localRoot, 'One-test.tsx', `test.each(first)('row %s', () => {});`);

    const result = auditReact18Alignment({
      groups: [
        {
          upstreamPackage: 'fixture',
          upstreamDirectory: upstreamRoot,
          localDirectory: localRoot,
        },
      ],
      fileExclusions: [],
      caseOverrides: [],
    });

    expect(result.summary.mappedCases).toBe(1);
    expect(result.summary.unclassifiedCases).toBe(1);
    expect(result.complete).toBe(false);
  });

  it('uses the upstream line to disambiguate repeated case titles', () => {
    const upstreamRoot = createTemporaryDirectory('line-upstream');
    const localRoot = createTemporaryDirectory('line-local');
    write(
      upstreamRoot,
      'One-test.js',
      `it('same', () => {});\nit('same', () => {});`
    );
    write(
      localRoot,
      'One-test.tsx',
      `it('same', () => {});\nit('renamed', () => {});`
    );

    const result = auditReact18Alignment({
      groups: [
        {
          upstreamPackage: 'fixture',
          upstreamDirectory: upstreamRoot,
          localDirectory: localRoot,
        },
      ],
      fileExclusions: [],
      caseOverrides: [
        {
          upstream: 'fixture/One-test.js',
          upstreamLine: 2,
          caseNames: ['same'],
          localCaseName: 'renamed',
        },
      ],
    });

    expect(result.summary.mappedCases).toBe(2);
    expect(result.summary.unclassifiedCases).toBe(0);
    expect(result.summary.localExtraCases).toBe(0);
  });
});
