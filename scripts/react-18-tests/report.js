import { relative, resolve } from 'path';

const CLASSIFIED_STATUSES = [
  'public-behavior-fail',
  'architecture-divergence',
  'harness-blocked',
  'deprecated-or-internal',
  'excluded',
];

function normalizePath(path) {
  return path?.replaceAll('\\', '/') ?? '';
}

function localPath(fileName, cwd) {
  const normalizedName = normalizePath(fileName);
  const normalizedCwd = normalizePath(resolve(cwd));
  return normalizedName.startsWith(`${normalizedCwd}/`)
    ? normalizedName.slice(normalizedCwd.length + 1)
    : normalizePath(relative(cwd, fileName));
}

function escapeTableCell(value) {
  return String(value ?? '')
    .replaceAll('|', '\\|')
    .replace(/\s+/g, ' ')
    .trim();
}

function code(value) {
  return value ? `\`${escapeTableCell(value)}\`` : '';
}

function firstFailureMessage(assertion, cwd) {
  const message = assertion?.failureMessages?.[0] ?? '';
  if (!message) return '';
  const normalizedCwd = normalizePath(resolve(cwd));
  return normalizePath(message)
    .replaceAll(`${normalizedCwd}/`, '')
    .split('\n')[0]
    .replace(/\s+/g, ' ')
    .trim();
}

function executionByLocation(vitestResult, cwd) {
  const executions = new Map();
  for (const file of vitestResult.testResults ?? []) {
    const local = localPath(file.name, cwd);
    for (const assertion of file.assertionResults ?? []) {
      const line = assertion.location?.line;
      if (line) executions.set(`${local}\0${line}`, assertion);
    }
  }
  return executions;
}

function executionByTitle(vitestResult, cwd) {
  const executions = new Map();
  for (const file of vitestResult.testResults ?? []) {
    const local = localPath(file.name, cwd);
    for (const assertion of file.assertionResults ?? []) {
      const key = `${local}\0${assertion.title}`;
      const existing = executions.get(key) ?? [];
      existing.push(assertion);
      executions.set(key, existing);
    }
  }
  return executions;
}

function executionByFullName(vitestResult, cwd) {
  const executions = new Map();
  for (const file of vitestResult.testResults ?? []) {
    const local = localPath(file.name, cwd);
    for (const assertion of file.assertionResults ?? []) {
      executions.set(`${local}\0${assertion.fullName}`, assertion);
    }
  }
  return executions;
}

function statusFor(mappedCase, assertion) {
  const classifiedStatus =
    mappedCase.behaviorStatus ??
    (mappedCase.status !== 'mapped'
      ? mappedCase.status
      : mappedCase.structuralStatus);
  if (CLASSIFIED_STATUSES.includes(classifiedStatus)) {
    return classifiedStatus;
  }
  if (
    !assertion ||
    assertion.status === 'pending' ||
    assertion.status === 'skipped' ||
    assertion.status === 'todo'
  ) {
    return 'not-executed';
  }
  return assertion.status === 'passed' ? 'pass' : 'public-behavior-fail';
}

function executionCounts(vitestResult) {
  const counts = { passed: 0, failed: 0, skipped: 0, pending: 0 };
  for (const file of vitestResult.testResults ?? []) {
    for (const assertion of file.assertionResults ?? []) {
      if (assertion.status === 'passed') counts.passed += 1;
      else if (assertion.status === 'failed') counts.failed += 1;
      else if (assertion.status === 'skipped') counts.skipped += 1;
      else counts.pending += 1;
    }
  }
  return counts;
}

function recommendation(status) {
  switch (status) {
    case 'pass':
      return 'Keep as a compatibility regression test.';
    case 'public-behavior-fail':
      return 'Create a focused runtime follow-up.';
    case 'architecture-divergence':
      return 'Documented difference; do not emulate Fiber internals.';
    case 'harness-blocked':
      return 'Improve the harness before judging runtime compatibility.';
    case 'deprecated-or-internal':
    case 'excluded':
      return 'Keep the explicit exclusion and review it when the support scope changes.';
    default:
      return 'Classify or execute this case before claiming compatibility.';
  }
}

export function renderReact18Report(
  audit,
  vitestResult,
  { baseline, preAuditResults = null },
  { cwd = process.cwd(), runDate = new Date().toISOString().slice(0, 10) } = {}
) {
  const byLocation = executionByLocation(vitestResult, cwd);
  const byTitle = executionByTitle(vitestResult, cwd);
  const byFullName = executionByFullName(vitestResult, cwd);
  const rows = [];

  for (const mappedCase of audit.cases) {
    if (!mappedCase.upstreamCase) continue;
    let assertion = mappedCase.local
      ? byLocation.get(
          `${localPath(mappedCase.local, cwd)}\0${mappedCase.localLine}`
        )
      : null;
    if (!assertion && mappedCase.local && mappedCase.localCase) {
      assertion = byFullName.get(
        `${localPath(mappedCase.local, cwd)}\0${mappedCase.localCase.replaceAll(' > ', ' ')}`
      );
    }
    if (!assertion && mappedCase.local && mappedCase.localCase) {
      const title = mappedCase.localCase.split(' > ').at(-1);
      const candidates = byTitle.get(
        `${localPath(mappedCase.local, cwd)}\0${title}`
      );
      if (candidates?.length === 1) assertion = candidates[0];
    }
    const status = statusFor(mappedCase, assertion);
    rows.push({
      status,
      upstream: `${mappedCase.upstream}:${mappedCase.upstreamLine}`,
      upstreamCase: mappedCase.upstreamCase,
      local: mappedCase.local
        ? `${localPath(mappedCase.local, cwd)}:${mappedCase.localLine}`
        : '',
      registration: mappedCase.registration ?? '',
      summary:
        mappedCase.reason ||
        firstFailureMessage(assertion, cwd) ||
        (status === 'not-executed'
          ? 'The adapted case is skipped or was not registered by Vitest.'
          : ''),
      recommendation: recommendation(status),
    });
  }

  for (const invalid of audit.invalidRegistrations ?? []) {
    rows.push({
      status: 'invalid-registration',
      upstream: '',
      upstreamCase: invalid.fullName,
      local: `${localPath(invalid.local, cwd)}:${invalid.line}`,
      registration: invalid.registration,
      summary: 'The conditional skip does not use the Vitest 4 chainable API.',
      recommendation:
        'Rewrite skipIf(flag, name, fn) as skipIf(flag)(name, fn).',
    });
  }

  rows.sort(
    (left, right) =>
      left.upstream.localeCompare(right.upstream) ||
      left.upstreamCase.localeCompare(right.upstreamCase)
  );
  const statuses = [
    'pass',
    'public-behavior-fail',
    'not-executed',
    'architecture-divergence',
    'harness-blocked',
    'deprecated-or-internal',
    'excluded',
    'invalid-registration',
    'local-extra',
  ];
  const counts = Object.fromEntries(
    statuses.map((status) => [
      status,
      rows.filter((row) => row.status === status).length,
    ])
  );
  const publicFailureCount = counts['public-behavior-fail'];
  const executed = executionCounts(vitestResult);
  const sourceConclusion = audit.complete ? '通过' : '未通过';
  const behaviorConclusion = publicFailureCount
    ? `存在 ${publicFailureCount} 个公开行为差异，另有 ${counts['not-executed']} 个上游 case 尚未执行`
    : `当前已执行用例未发现公开行为差异，另有 ${counts['not-executed']} 个上游 case 尚未执行`;
  const currentPassed = vitestResult.numPassedTests ?? 0;
  const currentTotal = vitestResult.numTotalTests ?? 0;
  const baselineDelta = preAuditResults
    ? `- 本轮变化：实际通过 ${currentPassed - preAuditResults.passed >= 0 ? '+' : ''}${currentPassed - preAuditResults.passed}；Vitest 注册 invocation ${currentTotal - preAuditResults.total >= 0 ? '+' : ''}${currentTotal - preAuditResults.total}。注册数增加主要来自修正旧的非链式 skipIf 调用。`
    : null;

  return [
    '# React 18 上游测试兼容性报告',
    '',
    `- 运行日期：${runDate}`,
    `- 上游版本：${baseline.tag}`,
    `- 上游 commit：${baseline.commit}`,
    '- 运行命令：`pnpm report:react18`',
    `- 来源完整性：${sourceConclusion}`,
    `- 行为兼容性：${behaviorConclusion}`,
    `- Vitest 执行结果：passed: ${executed.passed}；failed: ${executed.failed}；skipped: ${executed.skipped}；pending/todo: ${executed.pending}；total: ${executed.passed + executed.failed + executed.skipped + executed.pending}`,
    ...(baselineDelta ? [baselineDelta] : []),
    `- 来源汇总：upstream files: ${audit.summary.upstreamFiles}；local files: ${audit.summary.localFiles}；upstream cases: ${audit.summary.upstreamCases}；mapped: ${audit.summary.mappedCases}；classified exclusions: ${audit.summary.excludedCases}；unclassified: ${audit.summary.unclassifiedCases}；invalid registration: ${audit.summary.invalidRegistrations}`,
    `- 兼容性汇总：${statuses.map((status) => `${status}: ${counts[status]}`).join('；')}`,
    '',
    '> 兼容性汇总按上游源码中的静态 case 定义计数；Vitest 会展开参数化测试，因此其 invocation 数可能更大。',
    '> `not-executed` 只表示当前没有执行到断言，不能视为已兼容。`architecture-divergence` 表示用例只验证 Fiber 内部实现，Vuact 不以复刻这些行为为目标。',
    '',
    '## 未对齐与未验证清单',
    '',
    '| 状态 | 上游测试 | 上游 Case | 本地测试 | 注册状态 | 摘要 | 后续建议 |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...rows
      .filter((row) => row.status !== 'pass')
      .map(
        (row) =>
          `| ${row.status} | ${code(row.upstream)} | ${code(row.upstreamCase)} | ${code(row.local)} | ${code(row.registration)} | ${escapeTableCell(row.summary)} | ${escapeTableCell(row.recommendation)} |`
      ),
    '',
  ].join('\n');
}

export function resolveReact18ReportExitCode(auditComplete, testExitCode) {
  return auditComplete ? testExitCode : testExitCode || 1;
}
