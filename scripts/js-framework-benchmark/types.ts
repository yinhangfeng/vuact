export type JfbMode = 'size' | 'full';
export type FrameworkName = 'vuact' | 'react';
export type ModuleGroup =
  | 'vuact-dom'
  | 'vuact'
  | 'vue-runtime'
  | 'benchmark-app'
  | 'other';

export interface JfbOptions {
  mode: JfbMode;
  refresh: boolean;
  chromePath?: string;
  count?: number;
}

export interface CommandResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

export interface LocalPackageInfo {
  vuactTarball: string;
  vuactDomTarball: string;
  vuactVersion: string;
  vuactDomVersion: string;
}

export interface CompatibilityPatch {
  file: string;
  description: string;
}

export interface PreparedBenchmark {
  root: string;
  vuactDir: string;
  reactDir: string;
  webdriverDir: string;
  serverDir: string;
  packages: LocalPackageInfo;
  patches: CompatibilityPatch[];
}

export interface OfficialResultFile {
  framework: string;
  benchmark: string;
  type: string;
  values: Record<
    string,
    {
      min?: number;
      max?: number;
      mean?: number;
      median: number;
      stddev?: number | null;
      values: number[];
    }
  >;
  sourcePath: string;
}

export interface OfficialFrameworkResult {
  framework: FrameworkName;
  frameworkPrefix: string;
  results: OfficialResultFile[];
  log: string;
  logPath: string;
}

export interface OfficialRunResult {
  port: number;
  serverLogPath: string;
  frameworks: {
    vuact: OfficialFrameworkResult;
    react: OfficialFrameworkResult;
  };
}

export interface AssetSize {
  rawBytes: number;
  gzipBytes: number;
  brotliBytes: number;
}

export interface ModuleContribution extends AssetSize {
  id: string;
  group: ModuleGroup;
}

export interface OfficialMetric {
  id: string;
  median: number;
  samples: number[];
}

export interface FrameworkSizeReport {
  framework: FrameworkName;
  official: Record<string, OfficialMetric>;
  assets: AssetSize;
  modules: ModuleContribution[];
  groups: Record<ModuleGroup, AssetSize>;
}

export interface SizeComparison {
  rawBytes: number;
  gzipBytes: number;
  brotliBytes: number;
  rawRatio: number | null;
  gzipRatio: number | null;
  brotliRatio: number | null;
}

export interface JfbReport {
  kind: 'js-framework-benchmark';
  createdAt: string;
  environment: Record<string, string | number | boolean | undefined>;
  config: {
    mode: JfbMode;
    count?: number;
    upstreamUrl: string;
    upstreamCommit: string;
    vuactCommit: string;
    chromePath: string;
    compatibilityPatches: string[];
  };
  frameworks: {
    vuact: FrameworkSizeReport;
    react: FrameworkSizeReport;
  };
  comparison: SizeComparison;
}
