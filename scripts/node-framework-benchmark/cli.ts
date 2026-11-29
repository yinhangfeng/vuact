#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import {
  HelpRequestedError,
  parseNodeBenchmarkArgs,
  renderAbabMarkdownReport,
  renderHelp,
  renderMarkdownReport,
  summarizeAbabReports,
  type AbabInputPaths,
  type NodeBenchmarkReport,
} from './report';
import { runNodeFrameworkBenchmark, writeNodeBenchmarkOutputs } from './runner';

async function readAbabReports(paths: AbabInputPaths) {
  const { before1, after1, before2, after2 } = paths;
  if (!before1 || !after1 || !before2 || !after2) {
    throw new Error(
      'ABAB summary requires --abab-before1, --abab-after1, --abab-before2, and --abab-after2'
    );
  }
  return {
    before1: await readReport(before1),
    after1: await readReport(after1),
    before2: await readReport(before2),
    after2: await readReport(after2),
  };
}

async function readReport(path: string): Promise<NodeBenchmarkReport> {
  return JSON.parse(await readFile(path, 'utf8'));
}

async function main() {
  try {
    const options = parseNodeBenchmarkArgs(process.argv.slice(2));
    if (options.abab) {
      const summary = summarizeAbabReports(await readAbabReports(options.abab));
      const markdown = renderAbabMarkdownReport(summary);
      if (options.json) {
        await writeFile(options.json, `${JSON.stringify(summary, null, 2)}\n`);
      }
      if (options.markdown) {
        await writeFile(options.markdown, markdown);
      } else {
        process.stdout.write(markdown);
      }
      return;
    }
    const report = await runNodeFrameworkBenchmark(options);
    await writeNodeBenchmarkOutputs(report);
    if (!options.markdown) {
      process.stdout.write(renderMarkdownReport(report));
    }
  } catch (error) {
    if (error instanceof HelpRequestedError) {
      process.stdout.write(`${renderHelp()}\n`);
      return;
    }
    throw error;
  }
}

await main();
