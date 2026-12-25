#!/usr/bin/env node
/**
 * 依赖更新流水线的本地入口 + CI 复用入口。
 *
 * 两条线（见 scripts/ci/dep-tracks.mjs）：
 *   vue    vue 家族 + 同版本的 @vuact/runtime-dom fork
 *   react  react 家族 + react-reconciler / @types/react-reconciler / scheduler
 *
 * 目标版本 = npm 上 latest 与 rc 里更新的那个；只改安装层（overrides /
 * 根 devDependencies），发布用的 dependencies / peerDependencies 不动。
 *
 * 子命令：
 *
 *   plan [--track vue|react] [--github-output]
 *       看两条线现在该跟到哪个版本。`--github-output` 会把要跑的线写进
 *       `matrix`（CI 的 strategy.matrix 直接吃），已经最新的线不在里面。
 *
 *   apply <track>
 *       把目标版本写进工作区并重算 lockfile（不提交、不 push）。
 *
 *   run <track> [--level standard|full]
 *       本地跑一条线：apply → pnpm install → 门禁套件 → 恢复工作区。
 *       要求工作区干净，结束时把 overrides / lockfile / node_modules
 *       恢复到跑之前那条线，可以反复跑。
 *
 *   publish <track> [--branch deps/<track>] [--base main] [--dry-run] [--force]
 *       从 origin/<base> 切一份 → apply → 提交 → force push 到 <branch>
 *       → 开或更新 PR。`--dry-run` 只生成提交，不 push、不开 PR。
 *       被上游阻塞（比如 fork 还没发）时只写 step summary / issue。
 *       内容与上一轮完全一致、且上一轮门禁红（PR 上挂着 `deps:red`）时跳过
 *       重跑，只写 summary；`--force` 取消这个短路。
 *       目标版本变了（PR 标题里的版本与这次不同）时，关掉旧 PR，在同一个分支
 *       上开一个新的——PR 只代表一个目标版本。
 *
 *   gate [--level standard|full]
 *       CI 门禁：`pnpm install --frozen-lockfile` + 各套件。失败时把失败的
 *       那一条写进 .deps/gate.json，交给 report 步骤评论 PR。
 *
 *   merge <track>
 *       校验 PR head == 本地 HEAD、摘掉 `deps:red` 后 squash 合并并删除分支。
 *
 *   report <track>
 *       门禁失败时：写 step summary、给 PR 打 `deps:red`、评论失败的那条
 *       命令（同一个 head 只评论一次）。
 *
 * 为什么 PR 不跑 ci.yaml：用 GITHUB_TOKEN 推的分支不会触发其它 workflow
 * （GitHub 防递归），所以门禁直接在本 workflow 里跑；口径与 ci.yaml 的
 * `check` + 上游套件一致，另外补了 `pnpm build`。
 */
import { execFileSync } from 'node:child_process';
import {
  appendFileSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  TRACKS,
  TRACK_BRANCH,
  TRACK_TITLE,
  prTargetVersion,
  prTitle,
  shouldSkipRerun,
  MANIFEST_FILE,
  WORKSPACE_FILE,
  createNpmRegistry,
  describeChange,
  planTrack,
  readCurrent,
  writePlan,
} from './dep-tracks.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const STATE_DIR = join(ROOT, '.deps');
const STATE_FILE = join(STATE_DIR, 'state.json');
const GATE_FILE = join(STATE_DIR, 'gate.json');
const RESTORE_FILES = [WORKSPACE_FILE, MANIFEST_FILE, 'pnpm-lock.yaml'];

/**
 * 门禁套件。CI 的 steps 与 `run` 共用这一份列表：
 *   standard = ci.yaml 的 `check` + 三条上游套件，再补 `build`
 *   full     = 再跑 ports 的 L1–L4（需要 Playwright，成本高、易 flaky）
 */
const GATES = {
  standard: ['check', 'test:vuact', 'test:react18', 'test:react19', 'build'],
  full: [
    'check',
    'test:vuact',
    'test:react18',
    'test:react19',
    'build',
    'test:ports',
  ],
};

const STEP_ORDER = [
  'publish',
  'install',
  'check',
  'test:vuact',
  'test:react18',
  'test:react19',
  'build',
  'test:ports',
  'merge',
];

function sh(command, args, options = {}) {
  execFileSync(command, args, { cwd: ROOT, stdio: 'inherit', ...options });
}

function capture(command, args, options = {}) {
  return execFileSync(command, args, {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options,
  }).trim();
}

function git(...args) {
  return capture('git', args);
}

function assertCleanTree(what) {
  const dirty = git('status', '--porcelain');
  if (dirty) {
    console.error(
      `[deps] ${what} 需要干净的工作区，当前有未提交改动：\n${dirty}\n` +
        '先 commit / stash 再跑'
    );
    process.exit(1);
  }
}

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function writeJson(file, value) {
  mkdirSync(STATE_DIR, { recursive: true });
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

function setOutput(name, value) {
  const file = process.env.GITHUB_OUTPUT;
  if (!file) {
    console.log(`[deps] ${name}=${value}`);
    return;
  }
  appendFileSync(file, `${name}=${value}\n`);
}

function summary(markdown) {
  const file = process.env.GITHUB_STEP_SUMMARY;
  if (!file) {
    console.log(markdown);
    return;
  }
  appendFileSync(file, `${markdown}\n`);
}

function runUrl() {
  const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
  if (!GITHUB_RUN_ID) {
    return '（本地运行）';
  }
  return `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`;
}

function resolvePlans(only = 'all', options = {}) {
  const registry = createNpmRegistry();
  const current = readCurrent(ROOT);
  const tracks = only === 'all' ? TRACKS : [only];
  return tracks.map((track) => planTrack(track, registry, current, options));
}

function primaryFrom(plan) {
  const key = plan.track === 'vue' ? 'vue' : 'react';
  return plan.changes.find((change) => change.key === key)?.from ?? null;
}

/** 提交信息里把 `^18.0.0` 这种范围写成 `18.x`，免得看成「装的是 18.0.0」 */
function rangeLabel(value) {
  if (!value) {
    return '∅';
  }
  if (/^[\^~]/.test(value)) {
    return `${value.replace(/^[\^~]/, '').split('.')[0]}.x`;
  }
  return value;
}

function ensureLabel(name, color, description) {
  try {
    sh('gh', [
      'label',
      'create',
      name,
      '--color',
      color,
      '--description',
      description,
      '--force',
    ]);
  } catch {
    // 打标签失败不影响合并；没有 issues 权限时也不该让整条线红
  }
}

function findOpenPr(branch) {
  return capture('gh', [
    'pr',
    'list',
    '--head',
    branch,
    '--state',
    'open',
    '--json',
    'number',
    '-q',
    '.[0].number // ""',
  ]);
}

/** 分支上上一轮的 tree；分支不存在时返回 null */
function branchTree(branch) {
  try {
    sh('git', [
      'fetch',
      '--quiet',
      'origin',
      `+refs/heads/${branch}:refs/remotes/origin/${branch}`,
    ]);
  } catch {
    return null;
  }
  try {
    return git('rev-parse', `refs/remotes/origin/${branch}^{tree}`);
  } catch {
    return null;
  }
}

function prHasLabel(number, label) {
  try {
    const raw = capture('gh', [
      'pr',
      'view',
      String(number),
      '--json',
      'labels',
      '-q',
      '[.labels[].name] | join(",")',
    ]);
    return raw.split(',').includes(label);
  } catch {
    return false;
  }
}

/**
 * 上一轮是不是红在「门禁」上（而不是 install / publish / merge）。
 * 只有门禁红才值得跳过重跑：install 挂多半是网络抖动、merge 挂是接口问题，
 * 这两种第二天该重试。
 */
function lastFailureIsGate(number) {
  try {
    const body = capture('gh', [
      'pr',
      'view',
      String(number),
      '--json',
      'comments',
      '-q',
      '.comments[-1].body // ""',
    ]);
    const match = /门禁失败：`([^`]+)`/.exec(body);
    if (!match) {
      return false;
    }
    const command = match[1];
    return command.startsWith('pnpm ') && !command.startsWith('pnpm install');
  } catch {
    return false;
  }
}

function prBody(track, plan, head) {
  const rows = plan.changes.map(
    (change) =>
      `| \`${change.key}\`（${change.file}） | \`${change.from ?? '∅'}\` | \`${change.to}\` |`
  );
  return [
    `<!-- deps-update:${track} -->`,
    '本 PR 由 `.github/workflows/deps-update.yml` 自动生成：把仓库**安装层**的 devDeps 跟到 npm 上的最新版本（稳定版或 RC），发布用的 `dependencies` / `peerDependencies` 一个字不动。',
    '',
    '| 项 | 之前 | 之后 |',
    '| --- | --- | --- |',
    ...rows,
    '',
    `门禁（全部通过才会自动 squash 合入 \`main\`）：${GATES.standard.map((suite) => `\`pnpm ${suite}\``).join('、')}。`,
    '',
    `- 分支：\`${TRACK_BRANCH[track]}\`，每次运行从 \`main\` 重建并 force push，不需要 rebase；`,
    `- 失败会留在原地并打上 \`deps:red\`，修好后下一次运行会重跑；`,
    `- 合并前会校验 PR head 与本地验证过的提交一致（\`${head}\`）。`,
  ].join('\n');
}

function ensurePr(track, { branch, base, plan, head }) {
  const title = prTitle(track, plan.version);
  const body = prBody(track, plan, head);
  let number = findOpenPr(branch);
  let replaced = null;
  if (number) {
    const current = capture('gh', [
      'pr',
      'view',
      String(number),
      '--json',
      'title',
      '-q',
      '.title',
    ]);
    const currentVersion = prTargetVersion(current);
    if (currentVersion && currentVersion !== plan.version) {
      // 目标版本换了：旧 PR 代表的是一个已经过期的决策，关掉；同一个分支上开新的
      sh('gh', [
        'pr',
        'close',
        String(number),
        '--comment',
        `目标版本已从 \`${currentVersion}\` 变为 \`${plan.version}\`，本 PR 过期关闭；同一个分支 \`${branch}\` 上会开一个新 PR。`,
      ]);
      console.log(
        `[deps] 目标版本 ${currentVersion} → ${plan.version}，关闭过期 PR #${number}`
      );
      replaced = number;
      number = null;
    }
  }
  if (number) {
    sh('gh', ['pr', 'edit', number, '--title', title, '--body', body]);
    console.log(`[deps] 更新已有 PR #${number}`);
  } else {
    sh('gh', [
      'pr',
      'create',
      '--base',
      base,
      '--head',
      branch,
      '--title',
      title,
      '--body',
      body,
    ]);
    number = capture('gh', [
      'pr',
      'view',
      branch,
      '--json',
      'number',
      '-q',
      '.number',
    ]);
    console.log(`[deps] 新建 PR #${number}`);
  }
  if (replaced) {
    try {
      sh('gh', [
        'pr',
        'comment',
        String(replaced),
        '--body',
        `已由 #${number} 接替（目标版本 \`${plan.version}\`）。`,
      ]);
    } catch {
      // 交叉引用失败不影响主流程
    }
  }
  ensureLabel('deps', '1f6feb', '自动依赖更新');
  ensureLabel(`deps:${track}`, '0e8a16', `${TRACK_TITLE[track]} 依赖线`);
  try {
    sh('gh', ['pr', 'edit', number, '--add-label', `deps,deps:${track}`]);
  } catch {
    // 同上，标签不是关键路径
  }
  return number;
}

function closeStalePr(track, branch) {
  try {
    const number = findOpenPr(branch);
    if (!number) {
      return;
    }
    sh('gh', [
      'pr',
      'close',
      number,
      '--comment',
      '依赖已经追平 npm 上的目标版本，本 PR 自动关闭。',
    ]);
    sh('git', ['push', 'origin', '--delete', branch]);
    console.log(`[deps] 关闭追平的 PR #${number}`);
  } catch (error) {
    console.log(`[deps] 关闭旧 PR 失败（忽略）：${error.message}`);
  }
}

function notifyBlocked(track, plan) {
  const title = `deps: ${track} ${plan.version} 等待配套包发布`;
  try {
    ensureLabel('deps:blocked', 'd93f0b', '依赖更新被上游缺失的包阻塞');
    const open = JSON.parse(
      capture('gh', [
        'issue',
        'list',
        '--state',
        'open',
        '--label',
        'deps:blocked',
        '--json',
        'number,title',
      ]) || '[]'
    );
    if (open.some((issue) => issue.title === title)) {
      console.log(`[deps] 已有阻塞 issue：${title}`);
      return;
    }
    sh('gh', [
      'issue',
      'create',
      '--title',
      title,
      '--label',
      'deps:blocked',
      '--body',
      [
        `\`deps-update\` 解析到 \`${track}\` 应该跟到 **${plan.version}**，但：`,
        '',
        `> ${plan.block}`,
        '',
        '补齐之后下一次运行会自动建 PR 并跑门禁。',
      ].join('\n'),
    ]);
  } catch (error) {
    console.log(`[deps] 建阻塞 issue 失败（忽略）：${error.message}`);
  }
}

function cmdPlan({ track = 'all', githubOutput = false, major = null }) {
  const plans = resolvePlans(track, { major });
  const rows = plans.map((plan) => ({
    track: plan.track,
    current: primaryFrom(plan) ?? plan.current?.overrides?.[plan.track] ?? '',
    target: plan.version,
    status: plan.status,
    detail: plan.block ?? plan.detail ?? '',
  }));

  const width = (key) =>
    Math.max(key.length, ...rows.map((row) => String(row[key]).length));
  const widths = {
    track: width('track'),
    current: width('current'),
    target: width('target'),
    status: width('status'),
  };
  const line = (row) =>
    [
      String(row.track).padEnd(widths.track),
      String(row.current).padEnd(widths.current),
      String(row.target).padEnd(widths.target),
      String(row.status).padEnd(widths.status),
      row.detail,
    ]
      .join('  ')
      .trimEnd();
  console.log(
    [
      'track'.padEnd(widths.track),
      'current'.padEnd(widths.current),
      'target'.padEnd(widths.target),
      'status'.padEnd(widths.status),
      'detail',
    ]
      .join('  ')
      .trimEnd()
  );
  for (const row of rows) {
    console.log(line(row));
  }

  if (githubOutput) {
    const include = plans
      .filter((plan) => plan.status !== 'up-to-date')
      .map((plan) => ({ track: plan.track }));
    setOutput('matrix', include.length ? JSON.stringify({ include }) : '');
    setOutput('tracks', include.map((item) => item.track).join(','));
  }

  summary(
    [
      '### 依赖更新计划',
      '',
      '| track | current | target | status | detail |',
      '| --- | --- | --- | --- | --- |',
      ...rows.map(
        (row) =>
          `| ${row.track} | \`${row.current}\` | \`${row.target}\` | ${row.status} | ${row.detail} |`
      ),
    ].join('\n')
  );
  return plans;
}

function applyPlan(plan) {
  for (const change of plan.changes) {
    console.log(`[deps] ${describeChange(change)}`);
  }
  writePlan(ROOT, plan);
  sh('pnpm', ['install', '--lockfile-only', '--no-frozen-lockfile']);
}

function restoreWorkspace() {
  console.log('\n[deps] 恢复工作区到默认线…');
  sh('git', ['checkout', '--', ...RESTORE_FILES]);
  sh('pnpm', ['install', '--no-frozen-lockfile']);
}

function runSuites(suites) {
  for (const suite of suites) {
    console.log(`\n[deps] pnpm ${suite}`);
    sh('pnpm', [suite]);
  }
}

function cmdApply(track, { major = null } = {}) {
  const plan = resolvePlans(track, { major })[0];
  if (plan.status === 'blocked') {
    throw new Error(`${track} 被上游阻塞：${plan.block}`);
  }
  if (plan.status === 'up-to-date') {
    console.log(`[deps] ${track} 已经是最新（${plan.version}）`);
    return plan;
  }
  applyPlan(plan);
  return plan;
}

function cmdRun(track, level) {
  assertCleanTree('run');
  const plan = resolvePlans(track)[0];
  if (plan.status === 'blocked') {
    console.error(`[deps] ${track} 被上游阻塞：${plan.block}`);
    process.exit(1);
  }
  if (plan.status === 'up-to-date') {
    console.log(`[deps] ${track} 已经是最新（${plan.version}），不用跑`);
    return;
  }

  let failed = false;
  try {
    applyPlan(plan);
    sh('pnpm', ['install', '--no-frozen-lockfile']);
    runSuites(GATES[level]);
  } catch (error) {
    failed = true;
    console.error(`\n[deps] ${track} 上有门禁失败：${error.message}`);
  } finally {
    restoreWorkspace();
  }
  if (failed) {
    process.exit(1);
  }
  console.log(`\n[deps] ${track} 通过 ✅（工作区已恢复）`);
}

function commitMessage(track, plan) {
  const primary = primaryFrom(plan);
  if (primary) {
    return `chore(deps): ${track} ${rangeLabel(primary)} → ${plan.version}`;
  }
  // 主体版本没变、只有配套包（@types/*、scheduler）跟着走
  return `chore(deps): ${track} 配套包同步 ${plan.changes
    .map((change) => change.key)
    .join(', ')}`;
}

function cmdPublish(track, { branch, base, dryRun, force }) {
  assertCleanTree('publish');
  branch = branch || TRACK_BRANCH[track];
  setOutput('changed', 'false');
  setOutput('pushed', 'false');
  setOutput('skipped', 'false');

  sh('git', [
    'fetch',
    '--quiet',
    'origin',
    `+refs/heads/${base}:refs/remotes/origin/${base}`,
  ]);
  const baseSha = git('rev-parse', '--short', `origin/${base}`);
  // 在 detached HEAD 上做提交：既不动本地 base 分支，也不留 deps/* 本地引用
  sh('git', ['checkout', '--quiet', '--detach', `origin/${base}`]);

  const plan = resolvePlans(track)[0];

  if (plan.status === 'blocked') {
    const text = `${track} 这一轮被阻塞：${plan.block}`;
    console.log(`[deps] ${text}`);
    summary(`### 依赖更新：${track}\n\n⛔ ${text}\n`);
    notifyBlocked(track, plan);
    return;
  }

  if (plan.status === 'up-to-date') {
    console.log(`[deps] ${track} 已经是最新（${plan.version}），不建分支`);
    summary(`### 依赖更新：${track}\n\n✅ 已经是最新（${plan.version}）\n`);
    closeStalePr(track, branch);
    return;
  }

  applyPlan(plan);

  sh('git', ['add', '-A']);
  let changed = true;
  try {
    git('diff', '--cached', '--quiet');
    changed = false;
  } catch {
    changed = true;
  }
  if (!changed) {
    console.log(`[deps] ${track} 的目标版本已经写过，没有产生改动`);
    setOutput('changed', 'false');
    return;
  }

  const message = commitMessage(track, plan);
  sh('git', [
    '-c',
    'user.name=deps-update',
    '-c',
    'user.email=deps-update@users.noreply.github.com',
    'commit',
    '--quiet',
    '-m',
    message,
  ]);
  const head = git('rev-parse', 'HEAD');
  console.log(`[deps] ${branch} ← ${head.slice(0, 7)}（${message}）`);

  // 同内容重跑短路：tree 与分支上一轮完全一致（目标版本没变、main 也没变），
  // 且上一轮门禁是红的（PR 上还挂着 deps:red），这一轮重跑只会得到同样的红。
  // 跳过门禁，等 main 或目标版本变化、或者人工 --force。
  const previousTree = branchTree(branch);
  const existingPr = findOpenPr(branch);
  if (
    shouldSkipRerun({
      dryRun,
      force,
      previousTree,
      headTree: git('rev-parse', 'HEAD^{tree}'),
      hasRed: Boolean(existingPr) && prHasLabel(existingPr, 'deps:red'),
      lastFailureIsGate: Boolean(existingPr) && lastFailureIsGate(existingPr),
    })
  ) {
    console.log(
      `[deps] 内容与上一轮一致且上一轮门禁失败（PR #${existingPr}），跳过重跑`
    );
    summary(
      [
        `### 依赖更新：${track}`,
        '',
        `⏭ 目标仍是 ${plan.version}，内容与上一轮完全一致（tree \`${previousTree.slice(0, 12)}\`），且上一轮门禁失败——跳过重跑。`,
        '',
        'main 或目标版本一变就会自动重跑；要强制重跑用 `workflow_dispatch` 勾上 `force`。',
      ].join('\n')
    );
    setOutput('skipped', 'true');
    return;
  }

  if (dryRun) {
    console.log('[deps] --dry-run：不 push、不开 PR');
    setOutput('changed', 'true');
    return;
  }

  sh('git', ['push', '--force', 'origin', `HEAD:refs/heads/${branch}`]);
  const pr = ensurePr(track, { branch, base, plan, head });
  writeJson(STATE_FILE, {
    track,
    branch,
    base,
    baseSha,
    pr,
    head,
    version: plan.version,
    changes: plan.changes,
  });
  setOutput('changed', 'true');
  setOutput('pushed', 'true');
  setOutput('pr', pr);

  summary(
    [
      `### 依赖更新：${track}`,
      '',
      `\`${base}@${baseSha}\` → ${plan.version}（PR #${pr}）`,
      '',
      `- ${plan.changes.map((change) => describeChange(change)).join('\n- ')}`,
    ].join('\n')
  );
}

function cmdGate(level) {
  const suites = GATES[level] ?? GATES.standard;
  const state = readJson(STATE_FILE) ?? {};
  let stage = 'install';
  writeJson(GATE_FILE, { level, stage, status: 'running' });

  try {
    sh('pnpm', ['install', '--frozen-lockfile']);
    for (const suite of suites) {
      stage = suite;
      writeJson(GATE_FILE, { level, stage, status: 'running' });
      console.log(`\n[deps] 门禁：pnpm ${suite}`);
      sh('pnpm', [suite]);
    }
    writeJson(GATE_FILE, { level, stage: 'done', status: 'pass' });
    summary(
      `### 依赖更新：${state.track ?? ''}\n\n✅ 门禁通过（${level}）：${suites
        .map((suite) => `\`pnpm ${suite}\``)
        .join('、')}\n`
    );
  } catch (error) {
    writeJson(GATE_FILE, { level, stage, status: 'fail' });
    summary(
      `### 依赖更新：${state.track ?? ''}\n\n❌ 门禁失败：\`pnpm ${stage}\`（${level}）\n`
    );
    console.error(`\n[deps] 门禁失败：pnpm ${stage}`);
    process.exit(1);
  }
}

function cmdMerge(track) {
  const state = readJson(STATE_FILE);
  if (!state?.pr) {
    console.log('[deps] 没有待合并的 PR，跳过');
    return;
  }
  const head = capture('gh', [
    'pr',
    'view',
    String(state.pr),
    '--json',
    'headRefOid',
    '-q',
    '.headRefOid',
  ]);
  const local = git('rev-parse', 'HEAD');
  if (head !== local) {
    console.error(
      `[deps] PR #${state.pr} 的 head（${head}）与验证过的提交（${local}）不一致，拒绝合并`
    );
    process.exit(1);
  }
  try {
    // 红的标记在合并成功后就是错的，摘掉；没有这个标签时 gh 会报错，忽略
    sh('gh', ['pr', 'edit', String(state.pr), '--remove-label', 'deps:red']);
  } catch {
    // 标签不在就算了
  }
  sh('gh', ['pr', 'merge', String(state.pr), '--squash', '--delete-branch']);
  summary(
    `### 依赖更新：${track}\n\n✅ 已 squash 合入 ${state.base}：${state.version}（PR #${state.pr}）\n`
  );
}

function failedStage() {
  const raw = process.env.DEPS_OUTCOMES;
  if (raw) {
    try {
      const outcomes = JSON.parse(raw);
      for (const key of STEP_ORDER) {
        if (outcomes[key] !== 'failure') {
          continue;
        }
        if (key === 'install') {
          return 'pnpm install --frozen-lockfile';
        }
        if (key === 'publish') {
          return 'node scripts/ci/update-deps.mjs publish';
        }
        if (key === 'merge') {
          return 'node scripts/ci/update-deps.mjs merge';
        }
        return `pnpm ${key}`;
      }
    } catch {
      // 落到读 gate.json
    }
  }
  const gate = readJson(GATE_FILE);
  if (gate?.status === 'fail') {
    return `pnpm ${gate.stage}`;
  }
  return '门禁（具体命令见日志）';
}

function cmdReport(track) {
  const state = readJson(STATE_FILE);
  const failed = failedStage();
  summary(
    `### 依赖更新：${track}\n\n❌ 失败：\`${failed}\`\n\n日志：${runUrl()}\n`
  );
  if (!state?.pr) {
    console.log('[deps] 没有 PR 可评论，只写 step summary');
    return;
  }
  ensureLabel('deps:red', 'd73a4a', '依赖更新门禁失败');
  try {
    sh('gh', ['pr', 'edit', String(state.pr), '--add-label', 'deps:red']);
    const last = capture('gh', [
      'pr',
      'view',
      String(state.pr),
      '--json',
      'comments',
      '-q',
      '.comments[-1].body // ""',
    ]);
    const marker = `head ${state.head}`;
    if (!last.includes(marker)) {
      sh('gh', [
        'pr',
        'comment',
        String(state.pr),
        '--body',
        `❌ 门禁失败：\`${failed}\`（${marker}）\n\n日志：${runUrl()}\n\n修好后下一次运行会 force push 到同一分支重跑。`,
      ]);
    }
  } catch (error) {
    console.log(`[deps] 评论 PR 失败（忽略）：${error.message}`);
  }
}

const argv = process.argv.slice(2);
const [command, positional] = argv;
const flags = argv.slice(1);

function flagValue(name, fallback) {
  const index = flags.indexOf(name);
  return index >= 0 && flags[index + 1] ? flags[index + 1] : fallback;
}

const track =
  flagValue('--track', undefined) ??
  (positional && !positional.startsWith('--') ? positional : undefined);

function requireTrack() {
  if (!track || !TRACKS.includes(track)) {
    console.error(
      `[deps] 需要 track 参数：${TRACKS.join(' | ')}（拿到的是 ${track ?? '空'}）`
    );
    process.exit(2);
  }
  return track;
}

if (!command || command === '--help' || command === '-h') {
  console.error(
    'usage: node scripts/ci/update-deps.mjs <plan|apply|run|publish|gate|merge|report> [track] [--track <track>] [--major <n>] [--level standard|full] [--branch <name>] [--base main] [--dry-run] [--force] [--github-output]'
  );
  process.exit(command ? 0 : 2);
}

if (command === 'plan') {
  cmdPlan({
    track: track ?? 'all',
    githubOutput: flags.includes('--github-output'),
    major: flagValue('--major', null),
  });
} else if (command === 'apply') {
  cmdApply(requireTrack(), { major: flagValue('--major', null) });
} else if (command === 'run') {
  cmdRun(requireTrack(), flagValue('--level', 'standard'));
} else if (command === 'publish') {
  cmdPublish(requireTrack(), {
    branch: flagValue('--branch', undefined),
    base: flagValue('--base', 'main'),
    dryRun: flags.includes('--dry-run'),
    force: flags.includes('--force'),
  });
} else if (command === 'gate') {
  cmdGate(flagValue('--level', 'standard'));
} else if (command === 'merge') {
  cmdMerge(requireTrack());
} else if (command === 'report') {
  cmdReport(requireTrack());
} else {
  console.error(`[deps] 未知子命令 ${command}`);
  process.exit(2);
}
