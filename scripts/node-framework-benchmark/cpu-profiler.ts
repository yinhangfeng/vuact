import { mkdir, writeFile as writeFileToDisk } from 'node:fs/promises';
import inspector from 'node:inspector';
import { dirname, join } from 'node:path';
import type { BenchmarkOperation } from './workload';

export type BenchmarkRuntimeName = 'react' | 'vuact' | 'vue-jsx';

export interface CpuProfileArtifact {
  type: 'cpu-profile';
  runtime: BenchmarkRuntimeName;
  operation: BenchmarkOperation;
  iteration: number;
  path: string;
}

export interface CpuProfileEvent {
  runtime: BenchmarkRuntimeName;
  operation: BenchmarkOperation;
  iteration: number;
}

export interface CpuProfileResult<T> {
  result: T;
  artifact: CpuProfileArtifact;
}

export interface CpuProfiler {
  profile<T>(
    event: CpuProfileEvent,
    callback: () => Promise<T>
  ): Promise<CpuProfileResult<T>>;
}

export interface CpuProfilerOptions {
  outputDir: string;
  sessionFactory?: () => InspectorProfilerSession;
  writeFile?: (path: string, content: string) => Promise<void>;
}

export interface InspectorProfilerSession {
  connect(): void;
  disconnect(): void;
  post(
    method: string,
    params: Record<string, unknown>,
    callback: (error: Error | null | undefined, result?: unknown) => void
  ): void;
}

export class CpuProfileError extends Error {
  readonly artifact?: CpuProfileArtifact;
  readonly errors: unknown[];

  constructor(errors: unknown[], artifact?: CpuProfileArtifact) {
    super(errors.map(formatErrorMessage).join('\n'));
    this.name = 'CpuProfileError';
    this.errors = errors;
    this.artifact = artifact;
  }
}

export function createCpuProfiler(options: CpuProfilerOptions): CpuProfiler {
  const sessionFactory = options.sessionFactory ?? createInspectorSession;
  const writeProfileFile = options.writeFile ?? writeProfileFileToDisk;

  return {
    async profile<T>(
      event: CpuProfileEvent,
      callback: () => Promise<T>
    ): Promise<CpuProfileResult<T>> {
      const session = sessionFactory();
      const errors: unknown[] = [];
      let artifact: CpuProfileArtifact | undefined;
      let result: T | undefined;
      let connected = false;

      try {
        session.connect();
        connected = true;
        await post(session, 'Profiler.enable');
        await post(session, 'Profiler.start');
      } catch (error) {
        disconnect(session, connected);
        throw new CpuProfileError([error]);
      }

      try {
        result = await callback();
      } catch (error) {
        errors.push(error);
      }

      try {
        const stopResult = await post(session, 'Profiler.stop');
        const profile = extractProfile(stopResult);
        artifact = createArtifact(options.outputDir, event);
        await writeProfileFile(
          artifact.path,
          `${JSON.stringify(profile, null, 2)}\n`
        );
      } catch (error) {
        errors.push(error);
      } finally {
        disconnect(session, connected);
      }

      if (errors.length > 0) {
        throw new CpuProfileError(errors, artifact);
      }

      return {
        result: result as T,
        artifact: artifact!,
      };
    },
  };
}

function createInspectorSession(): InspectorProfilerSession {
  return new inspector.Session();
}

function post(
  session: InspectorProfilerSession,
  method: string,
  params: Record<string, unknown> = {}
) {
  return new Promise<unknown>((resolve, reject) => {
    session.post(method, params, (error, result) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(result);
    });
  });
}

function extractProfile(stopResult: unknown) {
  if (stopResult && typeof stopResult === 'object' && 'profile' in stopResult) {
    return (stopResult as { profile: unknown }).profile;
  }
  return stopResult;
}

function createArtifact(
  outputDir: string,
  event: CpuProfileEvent
): CpuProfileArtifact {
  return {
    type: 'cpu-profile',
    runtime: event.runtime,
    operation: event.operation,
    iteration: event.iteration,
    path: join(
      outputDir,
      `${sanitizeFilePart(event.runtime)}-${sanitizeFilePart(
        event.operation
      )}-${event.iteration}.cpuprofile`
    ),
  };
}

function sanitizeFilePart(value: string) {
  return value.replace(/[^a-zA-Z0-9._-]+/g, '-');
}

async function writeProfileFileToDisk(path: string, content: string) {
  await mkdir(dirname(path), { recursive: true });
  await writeFileToDisk(path, content);
}

function disconnect(session: InspectorProfilerSession, connected: boolean) {
  if (!connected) {
    return;
  }
  try {
    session.disconnect();
  } catch {
    // 诊断产物写入失败不应让后续 benchmark 清理再次失败。
  }
}

function formatErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}
