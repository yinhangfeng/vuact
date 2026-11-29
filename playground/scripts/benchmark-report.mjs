export function createBrowserRuntimeInputs(input) {
  const runtimes = [
    {
      browser: input.browser,
      runtime: 'react',
      baseUrl: input.reactUrl,
      framework: input.framework,
      ops: input.ops,
      iterations: input.iterations,
      warmup: input.warmup,
      playwrightTraceDir: input.playwrightTraceDir,
      cpuProfileDir: input.cpuProfileDir,
      performanceTraceDir: input.performanceTraceDir,
      profile: false,
    },
    {
      browser: input.browser,
      runtime: 'vuact',
      baseUrl: input.vuactUrl,
      framework: input.framework,
      ops: input.ops,
      iterations: input.iterations,
      warmup: input.warmup,
      playwrightTraceDir: input.playwrightTraceDir,
      cpuProfileDir: input.cpuProfileDir,
      performanceTraceDir: input.performanceTraceDir,
      profile: input.profile,
    },
  ];

  if (input.vueJsxUrl) {
    runtimes.push({
      browser: input.browser,
      runtime: 'vue-jsx',
      baseUrl: input.vueJsxUrl,
      framework: 'keyed/vue-jsx',
      ops: input.ops,
      iterations: input.iterations,
      warmup: input.warmup,
      playwrightTraceDir: input.playwrightTraceDir,
      cpuProfileDir: input.cpuProfileDir,
      performanceTraceDir: input.performanceTraceDir,
      profile: false,
    });
  }

  return runtimes;
}

export function compareBrowserRuntimes(runtimes) {
  const react = runtimes.find((runtime) => runtime.runtime === 'react')?.result;
  const vuact = runtimes.find((runtime) => runtime.runtime === 'vuact')?.result;
  const vueJsx = runtimes.find(
    (runtime) => runtime.runtime === 'vue-jsx'
  )?.result;

  if (!react || !vuact) {
    return [];
  }

  return react.operations.map((reactOperation) => {
    const vuactOperation = vuact.operations.find(
      (operation) => operation.name === reactOperation.name
    );
    const vueJsxOperation = vueJsx?.operations.find(
      (operation) => operation.name === reactOperation.name
    );

    if (!vuactOperation) {
      return {
        operation: reactOperation.name,
        status: 'missing',
      };
    }

    return {
      operation: reactOperation.name,
      status:
        reactOperation.status === 'passed' &&
        vuactOperation.status === 'passed' &&
        (!vueJsxOperation || vueJsxOperation.status === 'passed')
          ? 'passed'
          : 'failed',
      react: reactOperation.duration,
      vuact: vuactOperation.duration,
      vueJsx: vueJsxOperation?.duration,
      ratio: {
        mean: safeRatio(
          vuactOperation.duration.mean,
          reactOperation.duration.mean
        ),
        median: safeRatio(
          vuactOperation.duration.median,
          reactOperation.duration.median
        ),
      },
      vueJsxRatio: vueJsxOperation
        ? {
            mean: safeRatio(
              vuactOperation.duration.mean,
              vueJsxOperation.duration.mean
            ),
            median: safeRatio(
              vuactOperation.duration.median,
              vueJsxOperation.duration.median
            ),
          }
        : undefined,
    };
  });
}

export function renderBrowserMarkdown(report) {
  const hasVueJsx = report.runtimes.some(
    (runtime) => runtime.runtime === 'vue-jsx'
  );
  const lines = [
    '# Vuact Benchmark 对比报告',
    '',
    `- Framework: \`${report.config.framework}\``,
    `- Operations: \`${report.config.ops.join(',')}\``,
    `- Iterations: \`${report.config.iterations}\``,
    `- Warmup: \`${report.config.warmup}\``,
    `- Profiling: \`${report.config.profile ? 'enabled' : 'disabled'}\``,
    `- Playwright trace: \`${report.config.playwrightTrace ? 'enabled' : 'disabled'}\``,
    `- CPU profile: \`${report.config.cpuProfile ? 'enabled' : 'disabled'}\``,
    `- Performance trace: \`${report.config.performanceTrace ? 'enabled' : 'disabled'}\``,
    `- Node: \`${report.environment.node}\``,
    `- Browser: \`${report.environment.browser}\``,
    `- Git: \`${report.environment.gitCommit ?? 'unknown'}\``,
    '',
  ];

  if (hasVueJsx) {
    lines.push(
      '`vue-jsx` 复用 JS Framework Benchmark 官方 `keyed/vue-jsx` 实现，仅替换挂载点接入本仓 harness，作为 Vue 基线对照。'
    );
    lines.push('');
    lines.push(
      '| Operation | React median | Vuact median | Vuact/React | Vue JSX median | Vuact/Vue JSX | Status |'
    );
    lines.push('| --- | ---: | ---: | ---: | ---: | ---: | --- |');

    for (const item of report.comparison) {
      lines.push(
        `| ${item.operation} | ${formatNumber(item.react?.median)} | ${formatNumber(
          item.vuact?.median
        )} | ${formatNumber(item.ratio?.median)} | ${formatNumber(
          item.vueJsx?.median
        )} | ${formatNumber(item.vueJsxRatio?.median)} | ${item.status} |`
      );
    }
  } else {
    lines.push('| Operation | React median | Vuact median | Ratio | Status |');
    lines.push('| --- | ---: | ---: | ---: | --- |');

    for (const item of report.comparison) {
      lines.push(
        `| ${item.operation} | ${formatNumber(item.react?.median)} | ${formatNumber(
          item.vuact?.median
        )} | ${formatNumber(item.ratio?.median)} | ${item.status} |`
      );
    }
  }

  lines.push('');
  lines.push('## Runtime 状态');
  lines.push('');

  for (const runtime of report.runtimes) {
    lines.push(
      `- \`${runtime.runtime}\`: ${runtime.status} (${runtime.url})${
        runtime.playwrightTracePath
          ? `，Playwright trace: \`${runtime.playwrightTracePath}\``
          : ''
      }`
    );
  }

  const profileArtifacts = report.runtimes.flatMap(
    (runtime) => runtime.profiles ?? []
  );
  if (profileArtifacts.length) {
    lines.push('');
    lines.push('## Profiling 产物');
    lines.push('');
    lines.push('| Runtime | Operation | Iteration | Type | Path |');
    lines.push('| --- | --- | ---: | --- | --- |');

    for (const artifact of profileArtifacts) {
      lines.push(
        `| ${artifact.runtime} | ${artifact.operation} | ${artifact.iteration} | ${artifact.type} | \`${artifact.path}\` |`
      );
    }
  }

  return `${lines.join('\n')}\n`;
}

export function renderBrowserConsoleSummary(report) {
  return [
    `[vuact-bench] status=${report.status}`,
    ...report.comparison.map((item) => {
      const vueJsxPart = item.vueJsx
        ? ` vue-jsx=${formatNumber(item.vueJsx?.median)}ms vuact/vue-jsx=${formatNumber(
            item.vueJsxRatio?.median
          )}`
        : '';
      return `[vuact-bench] ${item.operation}: ratio(median)=${formatNumber(
        item.ratio?.median
      )} react=${formatNumber(item.react?.median)}ms vuact=${formatNumber(
        item.vuact?.median
      )}ms${vueJsxPart}`;
    }),
  ].join('\n');
}

function safeRatio(value, baseline) {
  if (!Number.isFinite(value) || !Number.isFinite(baseline) || baseline === 0) {
    return null;
  }

  return value / baseline;
}

function formatNumber(value) {
  return typeof value === 'number' && Number.isFinite(value)
    ? value.toFixed(2)
    : 'n/a';
}
