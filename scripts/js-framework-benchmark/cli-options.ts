import { constants, readdirSync } from 'node:fs';
import { access } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import type { JfbOptions } from './types';

export class HelpRequestedError extends Error {
  constructor() {
    super('Help requested');
  }
}

export function parseJfbArgs(argv: string[]): JfbOptions {
  const options: JfbOptions = { mode: 'size', refresh: false };
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index]!;
    switch (argument) {
      case '--':
        break;
      case '--full':
        options.mode = 'full';
        break;
      case '--refresh':
        options.refresh = true;
        break;
      case '--chrome':
        options.chromePath = readValue(argv, ++index, argument);
        break;
      case '--count':
        options.count = readPositiveInteger(
          readValue(argv, ++index, argument),
          argument
        );
        break;
      case '--help':
      case '-h':
        throw new HelpRequestedError();
      default:
        throw new Error(`Unknown option: ${argument}`);
    }
  }
  return options;
}

export function renderJfbHelp() {
  return [
    'Usage: pnpm benchmark:jfb -- [options]',
    '',
    'Options:',
    '  --full             run the complete official benchmark suite',
    '  --refresh          recreate the pinned upstream cache',
    '  --chrome <path>    use this Chrome executable',
    '  --count <number>   override measured iterations (full mode)',
    '  --help, -h         show this help',
  ].join('\n');
}

export async function findChrome(
  explicit?: string,
  env: NodeJS.ProcessEnv = process.env,
  candidates: string[] = defaultChromeCandidates()
) {
  const paths = [explicit, env.CHROME_PATH, ...candidates].filter(
    (value): value is string => Boolean(value)
  );
  for (const path of paths) {
    try {
      await access(path, constants.X_OK);
      return path;
    } catch {
      // Continue to the next candidate.
    }
  }
  throw new Error(
    'Chrome executable was not found. Pass it with --chrome <path> or CHROME_PATH.'
  );
}

function readValue(argv: string[], index: number, option: string) {
  const value = argv[index];
  if (!value || value.startsWith('--')) {
    throw new Error(`Missing value for ${option}`);
  }
  return value;
}

function readPositiveInteger(raw: string, option: string) {
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${option} must be a positive integer`);
  }
  return value;
}

function defaultChromeCandidates() {
  const candidates = [
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ];
  const playwright = join(homedir(), '.cache', 'ms-playwright');
  return [...candidates, ...findPlaywrightCandidates(playwright)];
}

function findPlaywrightCandidates(root: string) {
  try {
    return readdirSync(root)
      .filter((name) => name.startsWith('chromium-'))
      .sort()
      .reverse()
      .map((name) => join(root, name, 'chrome-linux64', 'chrome'));
  } catch {
    return [];
  }
}
