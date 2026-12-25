import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  chooseMajorTarget,
  chooseTarget,
  prTargetVersion,
  prTitle,
  shouldSkipRerun,
  newest,
  pickReconciler,
  pickTypesReconciler,
  planReact,
  planTrack,
  planVue,
  readCurrent,
  resolveVueFork,
  setDevDepValue,
  setOverrideValue,
  writePlan,
} from '../ci/dep-tracks.mjs';

type FakeData = {
  tags?: Record<string, Record<string, string>>;
  versions?: Record<string, string[]>;
  fields?: Record<string, unknown>;
};

/** 与 createNpmRegistry 同形状的假 registry：单测不碰网络 */
function fakeRegistry(data: FakeData) {
  return {
    distTags: (pkg: string) => data.tags?.[pkg] ?? {},
    versions: (pkg: string) => data.versions?.[pkg] ?? [],
    field: (pkg: string, version: string, name: string) =>
      data.fields?.[`${pkg}@${version}#${name}`] ?? null,
  };
}

const REACT_REGISTRY = fakeRegistry({
  tags: {
    react: { latest: '19.3.1', rc: '19.0.0-rc.1' },
  },
  versions: {
    '@types/react': ['18.3.29', '19.3.4', '19.4.0-rc.1'],
    '@types/react-dom': ['18.3.7', '19.3.0'],
    scheduler: ['0.23.2', '0.28.0'],
    'react-reconciler': ['0.29.2', '0.31.0', '0.34.0'],
    '@types/react-reconciler': ['0.28.9', '0.31.0', '0.34.1'],
  },
  fields: {
    'react-dom@19.3.1#dependencies': { scheduler: '^0.28.0' },
    'react-reconciler@0.29.2#peerDependencies': { react: '^18.3.1' },
    'react-reconciler@0.31.0#peerDependencies': { react: '^19.0.0' },
    'react-reconciler@0.34.0#peerDependencies': { react: '^19.3.0' },
  },
});

const VUE_REGISTRY = fakeRegistry({
  tags: {
    vue: { latest: '3.5.48', rc: '3.6.0-rc.20' },
  },
  versions: {
    '@vuact/runtime-dom': [
      '3.5.48-vuact.0',
      '3.6.0-rc.20-vuact.0',
      '3.6.0-rc.20-vuact.1',
    ],
  },
});

const WORKSPACE_FIXTURE = [
  'packages:',
  '  - packages/*',
  'overrides:',
  "  '@types/react': ^18.0.0",
  "  '@types/react-dom': ^18.0.0",
  "  '@vue/reactivity': 3.5.48",
  "  '@vue/runtime-dom': npm:@vuact/runtime-dom@3.5.48-vuact.0",
  "  '@vue/runtime-vapor>@vue/runtime-dom:peer': 3.5.48-vuact.0",
  "  '@vue/server-renderer': 3.5.48",
  '  react: ^18.0.0',
  '  react-dom: ^18.0.0',
  '  vue: 3.5.48',
  '',
].join('\n');

const MANIFEST_FIXTURE = `${JSON.stringify(
  {
    name: 'fixture',
    devDependencies: {
      '@types/react': '^18.3.29',
      '@types/react-reconciler': '0.28.9',
      'react-reconciler': '0.29.2',
      scheduler: '0.23.2',
    },
  },
  null,
  2
)}\n`;

const CURRENT = {
  overrides: {
    vue: '3.6.0-rc.20',
    '@vue/reactivity': '3.6.0-rc.20',
    '@vue/server-renderer': '3.6.0-rc.20',
    '@vue/runtime-dom': 'npm:@vuact/runtime-dom@3.6.0-rc.20-vuact.1',
    '@vue/runtime-vapor>@vue/runtime-dom:peer': '3.6.0-rc.20-vuact.1',
    react: '19.3.1',
    'react-dom': '19.3.1',
    '@types/react': '19.3.4',
    '@types/react-dom': '19.3.0',
  },
  devDeps: {
    '@types/react': '^19.3.4',
    'react-reconciler': '0.34.0',
    '@types/react-reconciler': '0.34.1',
    scheduler: '0.28.0',
  },
};

const tempDirs: string[] = [];

function tempRepo(workspace = WORKSPACE_FIXTURE, manifest = MANIFEST_FIXTURE) {
  const dir = mkdtempSync(join(tmpdir(), 'vuact-deps-'));
  tempDirs.push(dir);
  writeFileSync(join(dir, 'pnpm-workspace.yaml'), workspace);
  writeFileSync(join(dir, 'package.json'), manifest);
  return dir;
}

afterEach(() => {
  while (tempDirs.length) {
    rmSync(tempDirs.pop()!, { recursive: true, force: true });
  }
});

describe('newest', () => {
  it('默认只认正式版', () => {
    expect(newest(['3.6.0-rc.20', '3.5.48', '3.6.0-beta.17'])).toBe('3.5.48');
  });

  it('允许预发布时按 semver 排序，RC 比 beta 新', () => {
    expect(
      newest(['3.5.48', '3.6.0-beta.17', '3.6.0-rc.20'], { prerelease: true })
    ).toBe('3.6.0-rc.20');
  });

  it('同号正式版比 RC 新', () => {
    expect(newest(['3.6.0-rc.20', '3.6.0'], { prerelease: true })).toBe(
      '3.6.0'
    );
  });
});

describe('chooseTarget', () => {
  it('稳定版和 RC 谁新跟谁', () => {
    expect(chooseTarget({ latest: '3.5.48', rc: '3.6.0-rc.20' })).toBe(
      '3.6.0-rc.20'
    );
    expect(chooseTarget({ latest: '3.6.0', rc: '3.6.0-rc.20' })).toBe('3.6.0');
  });

  it('rc tag 落后于正式版时跟正式版', () => {
    expect(chooseTarget({ latest: '19.3.1', rc: '19.0.0-rc.1' })).toBe(
      '19.3.1'
    );
  });
});

describe('resolveVueFork', () => {
  it('取同一 Vue 版本里最高的 -vuact.N', () => {
    expect(
      resolveVueFork(
        ['3.6.0-rc.20-vuact.0', '3.6.0-rc.20-vuact.1', '3.5.48-vuact.0'],
        '3.6.0-rc.20'
      )
    ).toBe('3.6.0-rc.20-vuact.1');
  });

  it('没有 fork 时返回 null', () => {
    expect(resolveVueFork(['3.5.48-vuact.0'], '3.6.0')).toBeNull();
  });
});

describe('planVue', () => {
  it('生成一整组 overrides，runtime-dom 指向 fork', () => {
    const plan = planVue(VUE_REGISTRY);
    expect(plan.block).toBeNull();
    expect(plan.overrides).toEqual({
      vue: '3.6.0-rc.20',
      '@vue/reactivity': '3.6.0-rc.20',
      '@vue/server-renderer': '3.6.0-rc.20',
      '@vue/runtime-dom': 'npm:@vuact/runtime-dom@3.6.0-rc.20-vuact.1',
      '@vue/runtime-vapor>@vue/runtime-dom:peer': '3.6.0-rc.20-vuact.1',
    });
  });

  it('fork 没发时标成 blocked，不产出 overrides', () => {
    const plan = planVue(
      fakeRegistry({
        tags: { vue: { latest: '3.6.0' } },
        versions: { '@vuact/runtime-dom': ['3.5.48-vuact.0'] },
      })
    );
    expect(plan.overrides).toBeNull();
    expect(plan.block).toContain('3.6.0-vuact.N');
  });
});

describe('planReact', () => {
  it('配套包装到与 react 19 匹配的版本', () => {
    const plan = planReact(REACT_REGISTRY);
    expect(plan.block).toBeNull();
    expect(plan.version).toBe('19.3.1');
    expect(plan.overrides).toEqual({
      react: '19.3.1',
      'react-dom': '19.3.1',
      '@types/react': '19.3.4',
      '@types/react-dom': '19.3.0',
    });
    expect(plan.devDeps).toEqual({
      '@types/react': '^19.3.4',
      'react-reconciler': '0.34.0',
      '@types/react-reconciler': '0.34.1',
      scheduler: '0.28.0',
    });
  });

  it('没有对应 major 的类型包时标成 blocked', () => {
    const plan = planReact(
      fakeRegistry({
        tags: { react: { latest: '19.3.1' } },
        versions: {
          '@types/react': ['18.3.29'],
          '@types/react-dom': ['19.3.0'],
          scheduler: ['0.28.0'],
          'react-reconciler': ['0.34.0'],
          '@types/react-reconciler': ['0.34.1'],
        },
        fields: {
          'react-dom@19.3.1#dependencies': { scheduler: '^0.28.0' },
          'react-reconciler@0.34.0#peerDependencies': { react: '^19.3.0' },
        },
      })
    );
    expect(plan.block).toContain('@types/react');
  });
});

describe('shouldSkipRerun', () => {
  const same = {
    previousTree: 'tree-a',
    headTree: 'tree-a',
    hasRed: true,
    lastFailureIsGate: true,
  };

  it('内容一致且上一轮红在门禁上 → 跳过', () => {
    expect(shouldSkipRerun(same)).toBe(true);
  });

  it('内容变了（main 动了 / 目标版本变了）→ 不跳过', () => {
    expect(shouldSkipRerun({ ...same, headTree: 'tree-b' })).toBe(false);
  });

  it('上一轮不是门禁失败（install / publish / merge）→ 不跳过', () => {
    expect(shouldSkipRerun({ ...same, lastFailureIsGate: false })).toBe(false);
  });

  it('PR 上没有 deps:red → 不跳过', () => {
    expect(shouldSkipRerun({ ...same, hasRed: false })).toBe(false);
  });

  it('force 或 dry-run → 不跳过', () => {
    expect(shouldSkipRerun({ ...same, force: true })).toBe(false);
    expect(shouldSkipRerun({ ...same, dryRun: true })).toBe(false);
  });

  it('分支还不存在（没有上一轮 tree）→ 不跳过', () => {
    expect(shouldSkipRerun({ ...same, previousTree: null })).toBe(false);
  });
});

describe('PR 标题与目标版本', () => {
  it('标题带目标版本，能从标题反解出来', () => {
    const title = prTitle('react', '19.3.1');
    expect(title).toBe('chore(deps): React → 19.3.1');
    expect(prTargetVersion(title)).toBe('19.3.1');
  });

  it('解析不出来时返回 null（当作同版本，不换 PR）', () => {
    expect(prTargetVersion('人手改过的标题')).toBeNull();
    expect(prTargetVersion(undefined)).toBeNull();
  });
});

describe('chooseMajorTarget', () => {
  const registry = fakeRegistry({
    tags: { react: { latest: '19.3.1', rc: '19.4.0-rc.1' } },
    versions: { react: ['18.3.1', '19.3.1', '19.4.0-rc.1', '20.0.0-rc.2'] },
  });

  it('只看指定大版本，rc 更新时取 rc', () => {
    expect(chooseMajorTarget(registry, 19)).toBe('19.4.0-rc.1');
    expect(chooseMajorTarget(registry, 18)).toBe('18.3.1');
  });

  it('该大版本没有版本时抛错', () => {
    expect(() => chooseMajorTarget(registry, 21)).toThrow('react 21.x');
  });
});

describe('planReact --major（18/19 双线门禁）', () => {
  const registry = fakeRegistry({
    versions: {
      react: ['18.3.1', '19.3.1'],
      '@types/react': ['18.3.29', '19.3.4'],
      '@types/react-dom': ['18.3.7', '19.3.0'],
      scheduler: ['0.23.2', '0.28.0'],
      'react-reconciler': ['0.29.2', '0.34.0'],
      '@types/react-reconciler': ['0.28.9', '0.34.1'],
    },
    fields: {
      'react-dom@18.3.1#dependencies': { scheduler: '^0.23.2' },
      'react-dom@19.3.1#dependencies': { scheduler: '^0.28.0' },
      'react-reconciler@0.29.2#peerDependencies': { react: '^18.3.1' },
      'react-reconciler@0.34.0#peerDependencies': { react: '^19.3.0' },
    },
  });

  it('钉 18 时配套包也回到 18 线', () => {
    const plan = planReact(registry, { major: 18 });
    expect(plan.version).toBe('18.3.1');
    expect(plan.overrides).toEqual({
      react: '18.3.1',
      'react-dom': '18.3.1',
      '@types/react': '18.3.29',
      '@types/react-dom': '18.3.7',
    });
    expect(plan.devDeps).toEqual({
      '@types/react': '^18.3.29',
      'react-reconciler': '0.29.2',
      '@types/react-reconciler': '0.28.9',
      scheduler: '0.23.2',
    });
  });

  it('钉 19 时配套包在 19 线', () => {
    const plan = planReact(registry, { major: 19 });
    expect(plan.version).toBe('19.3.1');
    expect(plan.devDeps['react-reconciler']).toBe('0.34.0');
    expect(plan.devDeps.scheduler).toBe('0.28.0');
  });
});

describe('pickReconciler', () => {
  it('跳过 peer 不接受目标 React 的更高版本', () => {
    const registry = fakeRegistry({
      versions: {
        'react-reconciler': ['0.31.0', '0.34.0'],
      },
      fields: {
        'react-reconciler@0.31.0#peerDependencies': { react: '^19.0.0' },
        'react-reconciler@0.34.0#peerDependencies': { react: '^19.5.0' },
      },
    });
    expect(pickReconciler(registry, '19.3.1')).toBe('0.31.0');
  });

  it('类型包取 minor 不超过 reconciler 的最高版本', () => {
    expect(pickTypesReconciler(['0.28.9', '0.31.0', '0.34.1'], '0.34.0')).toBe(
      '0.34.1'
    );
    expect(pickTypesReconciler(['0.28.9', '0.31.0'], '0.29.2')).toBe('0.28.9');
  });
});

describe('planTrack', () => {
  it('已追平时没有变更', () => {
    expect(planTrack('vue', VUE_REGISTRY, CURRENT).status).toBe('up-to-date');
    expect(planTrack('react', REACT_REGISTRY, CURRENT).status).toBe(
      'up-to-date'
    );
  });

  it('只差一个配套包也算 update，并且只列这一条', () => {
    const plan = planTrack('react', REACT_REGISTRY, {
      ...CURRENT,
      devDeps: { ...CURRENT.devDeps, scheduler: '0.23.2' },
    });
    expect(plan.status).toBe('update');
    expect(plan.changes).toEqual([
      {
        file: 'package.json',
        key: 'scheduler',
        from: '0.23.2',
        to: '0.28.0',
      },
    ]);
  });
});

describe('改写 overrides / devDependencies', () => {
  it('只改目标行，不动同前缀的其它键', () => {
    const next = setOverrideValue(WORKSPACE_FIXTURE, '@types/react', '19.3.4');
    expect(next).toContain("'@types/react': 19.3.4");
    expect(next).toContain("'@types/react-dom': ^18.0.0");
    expect(next).not.toContain("'@types/react': ^18.0.0");
  });

  it('devDependencies 里 @types/react 不会误伤 @types/react-reconciler', () => {
    const next = setDevDepValue(MANIFEST_FIXTURE, '@types/react', '^19.3.4');
    expect(next).toContain('"@types/react": "^19.3.4"');
    expect(next).toContain('"@types/react-reconciler": "0.28.9"');
  });

  it('找不到键时直接报错，不静默跳过', () => {
    expect(() =>
      setDevDepValue(MANIFEST_FIXTURE, 'scheduler-x', '1.0.0')
    ).toThrow(/找不到/);
  });
});

describe('writePlan', () => {
  it('把 react 线写进工作区且保持未管理的键不变', () => {
    const dir = tempRepo();
    const plan = planTrack('react', REACT_REGISTRY, readCurrent(dir));
    expect(plan.status).toBe('update');

    writePlan(dir, plan);

    const workspace = readFileSync(join(dir, 'pnpm-workspace.yaml'), 'utf8');
    const manifest = JSON.parse(
      readFileSync(join(dir, 'package.json'), 'utf8')
    );
    expect(workspace).toContain('react: 19.3.1');
    expect(workspace).toContain("'@types/react': 19.3.4");
    expect(workspace).toContain("'@vue/reactivity': 3.5.48");
    expect(workspace).toContain('vue: 3.5.48');
    expect(manifest.devDependencies['react-reconciler']).toBe('0.34.0');
    expect(manifest.devDependencies['@types/react']).toBe('^19.3.4');
    expect(manifest.devDependencies.scheduler).toBe('0.28.0');
  });

  it('写完之后再读就是 up-to-date', () => {
    const dir = tempRepo();
    const plan = planTrack('vue', VUE_REGISTRY, readCurrent(dir));
    writePlan(dir, plan);
    writeFileSync(join(dir, 'pnpm-lock.yaml'), '# 测试不关心 lockfile\n');
    expect(planTrack('vue', VUE_REGISTRY, readCurrent(dir)).status).toBe(
      'up-to-date'
    );
  });
});
