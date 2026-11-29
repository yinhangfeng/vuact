import type { TestCaseInventory } from './inventory.js';

export type React18Classification =
  | 'mapped'
  | 'public-behavior-fail'
  | 'architecture-divergence'
  | 'harness-blocked'
  | 'deprecated-or-internal'
  | 'excluded'
  | 'unclassified'
  | 'local-extra';

export interface React18SourceGroup {
  upstreamPackage: string;
  upstreamDirectory: string;
  localDirectory: string;
}

export interface React18ClassificationEntry {
  upstream: string;
  upstreamLine?: number;
  caseNames?: readonly string[];
  localCaseName?: string;
  status?: React18Classification;
  reason?: string;
}

export interface React18AuditResult {
  files: Array<Record<string, unknown>>;
  cases: Array<Record<string, unknown>>;
  invalidRegistrations: TestCaseInventory[];
  dynamicCases: TestCaseInventory[];
  summary: {
    upstreamFiles: number;
    localFiles: number;
    upstreamCases: number;
    mappedCases: number;
    excludedCases: number;
    unclassifiedCases: number;
    localExtraCases: number;
    unclassifiedFiles: number;
    invalidRegistrations: number;
    dynamicCases: number;
  };
  complete: boolean;
}

export function auditReact18Alignment(options: {
  groups: React18SourceGroup[];
  fileExclusions?: readonly React18ClassificationEntry[];
  caseOverrides?: readonly React18ClassificationEntry[];
}): React18AuditResult;
