import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  assertLockstep,
  distTagForVersion,
  parseArgs,
  parseTagList,
  planPrereleaseVersion,
  readPublishablePackages,
  writeVersions,
} from '../release/prerelease.mjs';

/**
 * 预发布只在临时分支上生成版本提交与 tag，主线不动；这些用例锁定三件事：
 * 版本号怎么推导、dist-tag 怎么落、版本号只改 `version` 字段。
 */
describe('parseArgs', () => {
  it('默认从 HEAD 取源码、不是 dry-run', () => {
    expect(parseArgs(['alpha'])).toMatchObject({
      channel: 'alpha',
      from: 'HEAD',
      dryRun: false,
    });
  });

  it('--from / --dry-run / --base 都能解析', () => {
    expect(
      parseArgs(['rc', '--from', 'origin/main', '--base', '0.4.0', '--dry-run'])
    ).toMatchObject({
      channel: 'rc',
      from: 'origin/main',
      base: '0.4.0',
      dryRun: true,
    });
  });

  it('未知通道、base 与 bump 同时出现、base 带 prerelease 都报错', () => {
    expect(() => parseArgs(['preview'])).toThrow(/未知通道/);
    expect(() =>
      parseArgs(['alpha', '--base', '0.4.0', '--bump', 'minor'])
    ).toThrow(/只能给一个/);
    expect(() => parseArgs(['alpha', '--base', '0.4.0-beta.1'])).toThrow(
      /稳定/
    );
  });
});

describe('planPrereleaseVersion', () => {
  it('最高版本线已发稳定版：默认进下一条 patch 线', () => {
    expect(
      planPrereleaseVersion({
        channel: 'alpha',
        knownVersions: ['0.3.1', '0.3.2', '0.3.2-alpha.1'],
        latestStable: '0.3.2',
      })
    ).toEqual({
      version: '0.3.3-alpha.0',
      base: '0.3.3',
      channel: 'alpha',
      sequence: 0,
    });
  });

  it('同一条线上已有预发布：序号顺延', () => {
    expect(
      planPrereleaseVersion({
        channel: 'alpha',
        knownVersions: ['0.3.2', '0.3.3-alpha.0', '0.3.3-alpha.1'],
        latestStable: '0.3.2',
      }).version
    ).toBe('0.3.3-alpha.2');
  });

  it('不同通道各自计数', () => {
    expect(
      planPrereleaseVersion({
        channel: 'rc',
        knownVersions: ['0.4.0-alpha.3', '0.4.0-rc.0'],
        latestStable: '0.3.2',
      }).version
    ).toBe('0.4.0-rc.1');
  });

  it('--bump / --base 可以显式指定基线', () => {
    expect(
      planPrereleaseVersion({
        channel: 'beta',
        knownVersions: ['0.3.2'],
        latestStable: '0.3.2',
        bump: 'minor',
      }).version
    ).toBe('0.4.0-beta.0');
    expect(
      planPrereleaseVersion({
        channel: 'beta',
        knownVersions: ['0.3.2'],
        base: '0.6.0',
      }).version
    ).toBe('0.6.0-beta.0');
  });

  it('只有预发布 tag 时停在当前线，不额外进版', () => {
    expect(
      planPrereleaseVersion({
        channel: 'alpha',
        knownVersions: ['0.3.2-alpha.0'],
        latestStable: undefined,
      }).version
    ).toBe('0.3.2-alpha.1');
  });

  it('没有任何版本又不给 --base 时报错', () => {
    expect(() => planPrereleaseVersion({ channel: 'alpha' })).toThrow(/--base/);
  });
});

describe('distTagForVersion', () => {
  it('预发布按通道落 dist-tag，稳定版才是 latest', () => {
    expect(distTagForVersion('0.3.3-alpha.0')).toBe('alpha');
    expect(distTagForVersion('0.4.0-beta.2')).toBe('beta');
    expect(distTagForVersion('1.0.0-rc.1')).toBe('rc');
    expect(distTagForVersion('0.3.2')).toBe('latest');
  });

  it('非约定通道拒绝发布', () => {
    expect(() => distTagForVersion('0.3.3-preview.0')).toThrow(/不受支持/);
  });
});

describe('parseTagList', () => {
  it('兼容本地 tag 列表与 ls-remote 的 refs 形式，忽略剥皮行和非 semver', () => {
    expect(
      parseTagList(
        [
          'v0.3.2',
          'v0.3.3-alpha.0',
          'antd-v0.1.0-alpha.2',
          'pre-public-sync-20261129',
          '',
        ].join('\n')
      )
    ).toEqual(['0.3.2', '0.3.3-alpha.0']);
    expect(
      parseTagList(
        [
          'a1b2c3 refs/tags/v0.3.2',
          'd4e5f6 refs/tags/v0.3.2^{}',
          '778899 refs/tags/v0.3.3-alpha.1',
        ].join('\n')
      )
    ).toEqual(['0.3.2', '0.3.3-alpha.1']);
  });
});

describe('writeVersions', () => {
  it('只改根与可发布包的 version，private 包和依赖区间都不动', () => {
    const root = mkdtempSync(join(tmpdir(), 'vuact-prerelease-test-'));
    try {
      mkdirSync(join(root, 'packages', 'a'), { recursive: true });
      mkdirSync(join(root, 'packages', 'b'), { recursive: true });
      writeFileSync(
        join(root, 'package.json'),
        JSON.stringify(
          { name: 'root', version: '0.3.2', private: true },
          null,
          2
        )
      );
      writeFileSync(
        join(root, 'packages', 'a', 'package.json'),
        JSON.stringify(
          { name: 'a', version: '0.3.2', dependencies: { b: 'workspace:*' } },
          null,
          2
        )
      );
      writeFileSync(
        join(root, 'packages', 'b', 'package.json'),
        JSON.stringify({ name: 'b', version: '0.3.2', private: true }, null, 2)
      );

      const packages = readPublishablePackages(root);
      expect(packages.map((entry) => entry.name)).toEqual(['a']);
      expect(assertLockstep(packages)).toBe('0.3.2');

      writeVersions(root, '0.3.3-alpha.0');

      expect(
        JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version
      ).toBe('0.3.3-alpha.0');
      const released = JSON.parse(
        readFileSync(join(root, 'packages', 'a', 'package.json'), 'utf8')
      );
      expect(released.version).toBe('0.3.3-alpha.0');
      expect(released.dependencies).toEqual({ b: 'workspace:*' });
      expect(
        JSON.parse(
          readFileSync(join(root, 'packages', 'b', 'package.json'), 'utf8')
        ).version
      ).toBe('0.3.2');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
