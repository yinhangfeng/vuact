#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { runL1 } from './l1.js';
import { runL4 } from './l4.js';
import { resolvePortRoot } from './utils.js';

function parseCliArgs() {
  const args = process.argv.slice(process.argv[2] === '--' ? 3 : 2);
  const command = args[0] && !args[0].startsWith('-') ? args[0] : 'check';
  const rest = command === args[0] ? args.slice(1) : args;
  const { values } = parseArgs({
    args: rest,
    options: {
      port: {
        type: 'string',
      },
    },
  });
  return {
    command,
    portRoot: resolvePortRoot(values.port),
  };
}

async function main() {
  const { command, portRoot } = parseCliArgs();
  const results = [];

  if (command === 'l1' || command === 'check') {
    results.push(await runL1({ portRoot }));
  }
  if (command === 'l4' || command === 'check') {
    results.push(await runL4({ portRoot }));
  }
  if (!['l1', 'l4', 'check'].includes(command)) {
    throw new Error(`未知命令：${command}，可用命令为 l1、l4、check`);
  }

  for (const result of results) {
    console.log(`${result.name} 校验通过`);
    if (result.reportPath) {
      console.log(`覆盖率报告：${result.reportPath}`);
    }
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
