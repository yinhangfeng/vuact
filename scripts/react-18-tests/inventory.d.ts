export type TestRegistration =
  | 'run'
  | 'skip'
  | 'skip-if'
  | 'todo'
  | 'invalid-registration';

export interface TestCaseInventory {
  fullName: string;
  title: string;
  line: number;
  registration: TestRegistration;
  ownRegistration?: TestRegistration;
  dynamic: boolean;
}

export interface TestFileInventory {
  file: string;
  cases: TestCaseInventory[];
  invalidRegistrations: TestCaseInventory[];
  dynamicCases: TestCaseInventory[];
  hasCases: boolean;
}

export function inventorySource(
  source: string,
  fileName?: string
): TestFileInventory;
export function inventoryTestFile(filePath: string): TestFileInventory;
export function inventoryDirectory(root: string): TestFileInventory[];
