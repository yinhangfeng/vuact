import { relative, resolve } from 'path';

function normalizePath(path) {
  return path.replaceAll('\\', '/');
}

function escapeTableCell(value) {
  return String(value ?? '')
    .replaceAll('|', '\\|')
    .replace(/\s+/g, ' ')
    .trim();
}

function localPath(fileName, cwd) {
  const normalizedName = normalizePath(fileName);
  const normalizedCwd = normalizePath(resolve(cwd));
  return normalizedName.startsWith(`${normalizedCwd}/`)
    ? normalizedName.slice(normalizedCwd.length + 1)
    : normalizePath(relative(cwd, fileName));
}

function firstFailureMessage(assertion, cwd) {
  const message = assertion.failureMessages?.[0] ?? '';
  if (!message) return '';
  const normalizedCwd = normalizePath(resolve(cwd));
  return normalizePath(message)
    .replaceAll(`${normalizedCwd}/`, '')
    .split('\n')[0]
    .replace(/\s+/g, ' ')
    .trim();
}

function code(value) {
  return `\`${escapeTableCell(value)}\``;
}

/**
 * @param {any} vitestResult
 * @param {{
 *   baseline: {repository: string, tag: string, commit: string},
 *   cases: Array<{upstream: string, local: string, capability: string}>,
 *   exclusions: Array<{upstream: string, capability: string, reason: string}>,
 *   harnessBlocked?: Array<{local: string, caseNames: string[], reason: string}>,
 *   architectureDivergences?: Array<{local: string, caseNames: string[], reason: string}>
 * }} manifest
 * @param {{cwd?: string, runDate?: string}} [options]
 */
export function renderReact19Report(
  vitestResult,
  {
    baseline,
    cases,
    exclusions,
    harnessBlocked = [],
    architectureDivergences = [],
  },
  { cwd = process.cwd(), runDate = new Date().toISOString().slice(0, 10) } = {}
) {
  const casesByLocal = new Map(cases.map((entry) => [entry.local, entry]));
  const blocked = new Map(
    harnessBlocked.flatMap((entry) =>
      entry.caseNames.map((caseName) => [
        `${entry.local}\0${caseName}`,
        entry.reason,
      ])
    )
  );
  const divergent = new Map(
    architectureDivergences.flatMap((entry) =>
      entry.caseNames.map((caseName) => [
        `${entry.local}\0${caseName}`,
        entry.reason,
      ])
    )
  );
  const rows = [];

  for (const file of vitestResult.testResults ?? []) {
    const local = localPath(file.name, cwd);
    const definition = casesByLocal.get(local);
    if (!definition && local === 'test/react-19-test-utils.test.ts') continue;

    for (const assertion of file.assertionResults ?? []) {
      const blockedReason = blocked.get(`${local}\0${assertion.title}`);
      const divergenceReason = divergent.get(`${local}\0${assertion.title}`);
      const status = divergenceReason
        ? 'architecture-divergence'
        : blockedReason
          ? 'harness-blocked'
          : assertion.status === 'passed'
            ? 'pass'
            : assertion.status === 'failed'
              ? 'fail'
              : 'harness-blocked';
      const summary =
        divergenceReason ||
        blockedReason ||
        firstFailureMessage(assertion, cwd) ||
        (status === 'pass' ? '' : 'Vitest reported a pending test.');
      rows.push({
        status,
        upstream: definition?.upstream ?? local,
        caseName: assertion.title,
        capability: definition?.capability ?? 'test harness',
        local,
        summary,
        recommendation:
          status === 'pass'
            ? 'Keep as a compatibility regression test.'
            : status === 'architecture-divergence'
              ? 'Documented difference; do not emulate Fiber internals.'
              : status === 'fail'
                ? 'Create a focused runtime follow-up.'
                : 'Improve the harness before judging runtime compatibility.',
      });
    }
  }

  for (const exclusion of exclusions) {
    rows.push({
      status: 'excluded',
      upstream: exclusion.upstream,
      caseName: 'all cases',
      capability: exclusion.capability,
      local: 'not imported',
      summary: exclusion.reason,
      recommendation: 'Implement the API before importing its tests.',
    });
  }

  for (const entry of harnessBlocked) {
    const definition = casesByLocal.get(entry.local);
    for (const caseName of entry.caseNames) {
      const alreadyReported = rows.some(
        (row) => row.local === entry.local && row.caseName === caseName
      );
      if (alreadyReported) continue;
      rows.push({
        status: 'harness-blocked',
        upstream: definition?.upstream ?? entry.local,
        caseName,
        capability: definition?.capability ?? 'test harness',
        local: entry.local,
        summary: entry.reason,
      });
    }
  }

  for (const entry of architectureDivergences) {
    const definition = casesByLocal.get(entry.local);
    for (const caseName of entry.caseNames) {
      const alreadyReported = rows.some(
        (row) => row.local === entry.local && row.caseName === caseName
      );
      if (alreadyReported) continue;
      rows.push({
        status: 'architecture-divergence',
        upstream: definition?.upstream ?? entry.local,
        caseName,
        capability: definition?.capability ?? 'runtime architecture',
        local: entry.local,
        summary: entry.reason,
        recommendation:
          'Documented difference; do not emulate Fiber internals.',
      });
    }
  }

  const order = new Map([
    ['pass', 0],
    ['architecture-divergence', 1],
    ['fail', 2],
    ['harness-blocked', 3],
    ['excluded', 4],
  ]);
  rows.sort(
    (left, right) =>
      left.local.localeCompare(right.local) ||
      left.caseName.localeCompare(right.caseName) ||
      order.get(left.status) - order.get(right.status)
  );

  const counts = Object.fromEntries(
    [...order.keys()].map((status) => [
      status,
      rows.filter((row) => row.status === status).length,
    ])
  );
  const executed = {
    passed: vitestResult.numPassedTests ?? 0,
    failed: vitestResult.numFailedTests ?? 0,
    skipped: vitestResult.numPendingTests ?? 0,
  };
  const tableRows = rows.map(
    (row) =>
      `| ${row.status} | ${code(row.upstream)} | ${code(row.caseName)} | ${code(
        row.capability
      )} | ${code(row.local)} | ${escapeTableCell(row.summary)} | ${escapeTableCell(
        row.recommendation
      )} |`
  );

  return [
    '# React 19 上游测试兼容性报告',
    '',
    `- 运行日期：${runDate}`,
    `- 上游版本：${baseline.tag}`,
    `- 上游 commit：${baseline.commit}`,
    `- 运行命令：\`pnpm test:react19\``,
    `- Vitest 执行结果：passed: ${executed.passed}；failed: ${executed.failed}；skipped: ${executed.skipped}`,
    `- 汇总：pass: ${counts.pass}；architecture-divergence: ${counts['architecture-divergence']}；fail: ${counts.fail}；harness-blocked: ${counts['harness-blocked']}；excluded: ${counts.excluded}`,
    '',
    '> `architecture-divergence` 表示用例依赖 Fiber 调度、重放或遍历细节；Vuact 基于 Vue 递归渲染，不以复刻这些内部行为为目标。`fail` 表示公开行为仍未对齐；`harness-blocked` 表示测试环境尚不能可靠执行目标断言。',
    '> Vitest 执行结果只统计当前实际运行的用例；兼容性分类还包含主动跳过和未导入但需要记录的上游用例，因此两组数字的总数不同。',
    '',
    '## 未对齐范围',
    '',
    ...architectureDivergences.map(
      (entry) =>
        `- ${code(entry.local)}：${entry.caseNames.length} 个用例；${escapeTableCell(entry.reason)}`
    ),
    '',
    '| 状态 | 上游测试 | Case | Vuact API/行为 | 本地文件 | 摘要 | 后续建议 |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...tableRows,
    '',
  ].join('\n');
}
