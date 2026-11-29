import { spawn } from 'node:child_process';
import process from 'node:process';
import type { CommandResult } from './types';

export interface RunCommandOptions {
  cwd?: string;
  env?: NodeJS.ProcessEnv;
  signal?: AbortSignal;
  onStdout?: (chunk: string) => void;
  onStderr?: (chunk: string) => void;
}

export class CommandError extends Error {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;

  constructor(
    command: string,
    args: string[],
    exitCode: number,
    stdout: string,
    stderr: string,
    aborted = false
  ) {
    super(
      aborted
        ? `Command aborted: ${command} ${args.join(' ')}`
        : `Command failed (${exitCode}): ${command} ${args.join(' ')}`
    );
    this.name = 'CommandError';
    this.exitCode = exitCode;
    this.stdout = stdout;
    this.stderr = stderr;
  }
}

export function runCommand(
  command: string,
  args: string[],
  options: RunCommandOptions
): Promise<CommandResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: options.env,
      detached: process.platform !== 'win32',
      shell: process.platform === 'win32',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    let settled = false;

    const append = (value: string, current: string) =>
      (current + value).slice(-64 * 1024);
    child.stdout.on('data', (chunk: Buffer) => {
      const text = chunk.toString();
      stdout = append(text, stdout);
      options.onStdout?.(text);
    });
    child.stderr.on('data', (chunk: Buffer) => {
      const text = chunk.toString();
      stderr = append(text, stderr);
      options.onStderr?.(text);
    });

    const terminate = () => {
      if (child.pid == null) return;
      try {
        process.kill(
          process.platform === 'win32' ? child.pid : -child.pid,
          'SIGTERM'
        );
      } catch {
        // The process may already have exited.
      }
      const timer = setTimeout(() => {
        if (child.pid == null || child.exitCode != null) return;
        try {
          process.kill(
            process.platform === 'win32' ? child.pid : -child.pid,
            'SIGKILL'
          );
        } catch {
          // The process may have exited during the grace period.
        }
      }, 2_000);
      timer.unref();
    };

    const abort = () => terminate();
    options.signal?.addEventListener('abort', abort, { once: true });
    if (options.signal?.aborted) terminate();

    child.on('error', (error) => {
      if (settled) return;
      settled = true;
      options.signal?.removeEventListener('abort', abort);
      reject(error);
    });
    child.on('exit', (code, signal) => {
      if (settled) return;
      settled = true;
      options.signal?.removeEventListener('abort', abort);
      const exitCode = code ?? (signal ? 128 : 1);
      if (exitCode === 0 && !options.signal?.aborted) {
        resolve({ exitCode, stdout, stderr });
      } else {
        reject(
          new CommandError(
            command,
            args,
            exitCode,
            stdout,
            options.signal?.aborted ? `${stderr}Command aborted\n` : stderr,
            options.signal?.aborted
          )
        );
      }
    });
  });
}
