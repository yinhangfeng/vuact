/**
 * 临时 A/B 实验脚本：量化 createEventProxy / processEventProp 的真实耗时。
 *
 * 验证用户问题（第 3 点）："event proxy 次数多不代表瓶颈"。
 *
 * 模式：
 *   - baseline：默认实现，每次 mount/update 都为 onXxx prop 创建/复用 proxy
 *   - no-proxy：通过 __VUACT_BENCH_NO_PROXY__ 全局开关跳过 proxy 创建，
 *               直接把原 listener 透传给 Vue。Node-only benchmark 不真正派发事件，
 *               因此可作为 proxy 创建路径的上限消除实验。
 *
 * 操作覆盖：
 *   - run（1000 行 mount，event.proxy.created≈6018）
 *   - add（在已有 1000 行基础上 mount 1000 行）
 *   - select（仅根 update + 3000 wrapper memo bailout，proxy 几乎不创建）
 *   - delete（同 select）
 *   - update（300 行 props 改变，proxy 部分重建）
 *
 * 用法：pnpm exec tsx scripts/node-framework-benchmark/ab-event-proxy.ts
 */
import { performance } from 'node:perf_hooks';
import { createVuactRuntime } from './vuact-runtime';
import { actionForOperation, type BenchmarkOperation } from './workload';
import type { BenchmarkRuntime, RuntimeOptions } from './runtime';

const OPS: BenchmarkOperation[] = ['run', 'add', 'select', 'delete', 'update'];
const ITERATIONS = 8;
const WARMUP = 2;

interface OpResult {
  samples: number[];
  median: number;
  mean: number;
  proxyCreated: number; // 该操作中累计 event.proxy.created
}

function aggregate(samples: number[], proxyCreated: number): OpResult {
  const sorted = [...samples].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  return { samples, median, mean, proxyCreated };
}

async function runScenario(
  label: string,
  noProxy: boolean,
  createRuntime: (o: RuntimeOptions) => Promise<BenchmarkRuntime>
) {
  const ops: Record<string, OpResult> = {};

  for (const op of OPS) {
    const samples: number[] = [];
    let lastProxyCreated = 0;
    for (let i = 0; i < WARMUP + ITERATIONS; i++) {
      // 关键：proxy 开关在 mount 之前就要设好
      (globalThis as any).__VUACT_BENCH_NO_PROXY__ = noProxy;
      const rt = await createRuntime({ seed: 1, profile: true });
      try {
        await rt.renderInitial();
        // 对 run 之外的操作，先把 1000 行 mount 完
        if (op !== 'run') {
          await rt.dispatch({ type: 'run' });
        }
        rt.resetCounters();
        rt.resetMarks();
        const start = performance.now();
        await rt.dispatch(actionForOperation(op, rt.getState()));
        const dt = performance.now() - start;
        if (i >= WARMUP) {
          samples.push(dt);
          const marks = (globalThis as any).__VUACT_BENCH_MARKS__ as Record<
            string,
            number
          >;
          lastProxyCreated = marks?.['event.proxy.created'] ?? 0;
        }
      } finally {
        (globalThis as any).__VUACT_BENCH_NO_PROXY__ = false;
        rt.dispose();
      }
    }
    ops[op] = aggregate(samples, lastProxyCreated);
  }

  return { label, ops };
}

function fmt(n: number, digits = 3) {
  return n.toFixed(digits).padStart(8);
}

async function main() {
  const baseline = await runScenario(
    'vuact-baseline',
    false,
    createVuactRuntime
  );
  const noProxy = await runScenario('vuact-no-proxy', true, createVuactRuntime);

  console.log('\n# A/B：event proxy 创建路径的真实耗时\n');
  console.log(
    `iterations=${ITERATIONS}, warmup=${WARMUP}, seed=1, ops=${OPS.join(', ')}\n`
  );

  console.log(
    '| Op | Vuact baseline (ms) | Vuact -no-proxy (ms) | 节省 (ms) | 节省 % | proxy.created (baseline) |'
  );
  console.log('| --- | ---: | ---: | ---: | ---: | ---: |');
  for (const op of OPS) {
    const a = baseline.ops[op]!;
    const b = noProxy.ops[op]!;
    const saved = a.median - b.median;
    const pct = ((saved / a.median) * 100).toFixed(1);
    console.log(
      `| ${op} | ${fmt(a.median, 2)} | ${fmt(b.median, 2)} | ${fmt(
        saved,
        2
      )} | ${pct}% | ${a.proxyCreated} |`
    );
  }

  console.log('\n## raw samples');
  for (const op of OPS) {
    console.log(
      `\n${op}\n  baseline : ${baseline.ops[op]!.samples.map((s) => s.toFixed(2)).join(', ')}`
    );
    console.log(
      `  no-proxy : ${noProxy.ops[op]!.samples.map((s) => s.toFixed(2)).join(', ')}`
    );
  }
}

await main();
