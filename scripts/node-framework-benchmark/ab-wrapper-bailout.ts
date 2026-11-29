/**
 * 临时 A/B 实验脚本：量化 reactToVue.beforeUpdate 路径在 select/delete/update 三个
 * 操作中的真实耗时上限。
 *
 * 模式：
 *   - baseline：当前实现，记录每个 wrapper 的 beforeUpdate.body 耗时（ns 累加）
 *   - bailout：在 wrapper 的 onBeforeUpdate 入口直接 short-circuit，跳过
 *              internalInstance.beforeUpdate(elementRef.value)
 *
 * 差值 = wrapper update 在 Vuact 端真实付出的开销。
 *
 * 用法：tsx scripts/node-framework-benchmark/ab-wrapper-bailout.ts
 */
import { performance } from 'node:perf_hooks';
import { createReactRuntime } from './react-runtime';
import { createVuactRuntime } from './vuact-runtime';
import { actionForOperation, type BenchmarkOperation } from './workload';
import type { BenchmarkRuntime, RuntimeOptions } from './runtime';

const OPS: BenchmarkOperation[] = ['select', 'delete', 'update'];
const ITERATIONS = 8;
const WARMUP = 2;

interface OpResult {
  samples: number[];
  median: number;
  mean: number;
  min: number;
  max: number;
}

function aggregate(samples: number[]): OpResult {
  const sorted = [...samples].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  return {
    samples,
    median,
    mean,
    min: sorted[0] ?? 0,
    max: sorted[sorted.length - 1] ?? 0,
  };
}

async function timeOperation(
  rt: BenchmarkRuntime,
  op: BenchmarkOperation
): Promise<number> {
  await rt.dispatch({ type: 'run' }); // prepare
  rt.resetCounters();
  rt.resetMarks();
  const start = performance.now();
  await rt.dispatch(actionForOperation(op, rt.getState()));
  return performance.now() - start;
}

async function runScenario(
  label: string,
  bailoutMode: '' | 'full' | 'beforeUpdate-only',
  createRuntime: (o: RuntimeOptions) => Promise<BenchmarkRuntime>
) {
  const ops: Record<string, OpResult> = {};
  const timings: Record<
    string,
    Record<string, { count: number; totalMs: number }>
  > = {};

  for (const op of OPS) {
    const samples: number[] = [];
    let lastTimings: Record<string, { count: number; totalMs: number }> = {};
    for (let i = 0; i < WARMUP + ITERATIONS; i++) {
      // 初始挂载阶段必须不 bailout
      (globalThis as any).__VUACT_BENCH_BAILOUT__ = '';
      const rt = await createRuntime({ seed: 1, profile: true });
      try {
        await rt.renderInitial();
        await rt.dispatch({ type: 'run' });
        if (bailoutMode) {
          (globalThis as any).__VUACT_BENCH_BAILOUT__ = bailoutMode;
        }
        rt.resetCounters();
        rt.resetMarks();
        const start = performance.now();
        await rt.dispatch(actionForOperation(op, rt.getState()));
        const dt = performance.now() - start;
        if (i >= WARMUP) {
          samples.push(dt);
          lastTimings = (globalThis as any)
            .__VUACT_BENCH_TIMINGS__ as typeof lastTimings;
        }
      } finally {
        (globalThis as any).__VUACT_BENCH_BAILOUT__ = '';
        rt.dispose();
      }
    }
    ops[op] = aggregate(samples);
    timings[op] = { ...lastTimings };
  }

  return { label, ops, timings };
}

function fmt(n: number, digits = 3) {
  return n.toFixed(digits).padStart(8);
}

async function main() {
  // 1. React baseline
  const reactRes = await runScenario('react', '', createReactRuntime);

  // 2. Vuact baseline
  const vuactBaseline = await runScenario(
    'vuact-baseline',
    '',
    createVuactRuntime
  );

  // 3. Vuact bailout-onlyBeforeUpdate：只跳过 internalInstance.beforeUpdate(...)
  //    render/Vue patch 仍正常进行 → 量化 beforeUpdate 自身耗时
  const vuactOnlyBefore = await runScenario(
    'vuact-only-beforeUpdate',
    'beforeUpdate-only',
    createVuactRuntime
  );

  // 4. Vuact bailout-full：renderSkipped=true，跳过整条 wrapper update
  //    → 量化整条 wrapper update 耗时（render 闭包 + Vue patch + reactivity 调度）
  const vuactFull = await runScenario(
    'vuact-full-bailout',
    'full',
    createVuactRuntime
  );

  // 报告
  console.log(
    '\n# A/B: 量化 wrapper update 各段开销（select/delete/update）\n'
  );
  console.log(
    `iterations=${ITERATIONS}, warmup=${WARMUP}, seed=1, ops=${OPS.join(', ')}\n`
  );

  console.log(
    '| Op | React | Vuact baseline | Vuact -beforeUpdate | Vuact -all-wrapper | beforeUpdate 节省 | 全 wrapper 节省 |'
  );
  console.log('| --- | ---: | ---: | ---: | ---: | ---: | ---: |');
  for (const op of OPS) {
    const r = reactRes.ops[op]!;
    const a = vuactBaseline.ops[op]!;
    const b = vuactOnlyBefore.ops[op]!;
    const c = vuactFull.ops[op]!;
    const savedBefore = a.median - b.median;
    const savedFull = a.median - c.median;
    console.log(
      `| ${op} | ${fmt(r.median, 2)} | ${fmt(a.median, 2)} | ${fmt(
        b.median,
        2
      )} | ${fmt(c.median, 2)} | ${fmt(savedBefore, 2)} (${(
        (savedBefore / a.median) *
        100
      ).toFixed(1)}%) | ${fmt(savedFull, 2)} (${(
        (savedFull / a.median) *
        100
      ).toFixed(1)}%) |`
    );
  }

  console.log('\n## wrapper update 内部分段累计耗时（baseline）');
  console.log('| Op | section | count | totalMs |');
  console.log('| --- | --- | ---: | ---: |');
  const SECTIONS = [
    'reactToVue.elementRef.value',
    'reactToVue.internalBeforeUpdate',
  ];
  for (const op of OPS) {
    for (const section of SECTIONS) {
      const baseT = vuactBaseline.timings[op]?.[section];
      console.log(
        `| ${op} | ${section} | ${baseT?.count ?? 0} | ${fmt(
          baseT?.totalMs ?? 0,
          3
        )} |`
      );
    }
  }

  console.log('\n## raw samples');
  for (const op of OPS) {
    console.log(
      `\n${op}\n  react       : ${reactRes.ops[op]!.samples.map((s) => s.toFixed(2)).join(', ')}`
    );
    console.log(
      `  baseline    : ${vuactBaseline.ops[op]!.samples.map((s) => s.toFixed(2)).join(', ')}`
    );
    console.log(
      `  -beforeUpd  : ${vuactOnlyBefore.ops[op]!.samples.map((s) => s.toFixed(2)).join(', ')}`
    );
    console.log(
      `  -all-wrapper: ${vuactFull.ops[op]!.samples.map((s) => s.toFixed(2)).join(', ')}`
    );
  }
}

await main();
