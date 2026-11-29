export type OperationName =
  | 'run'
  | 'runLots'
  | 'add'
  | 'update'
  | 'select'
  | 'swapRows'
  | 'delete'
  | 'clear';

export interface OperationContext {
  waitForStableDom: () => Promise<void>;
  waitForCondition: (predicate: () => boolean) => Promise<void>;
}

export interface OperationCheck {
  ok: boolean;
  details: Record<string, unknown>;
}

export interface BenchmarkOperation {
  name: OperationName;
  prepare?: (context: OperationContext) => Promise<void>;
  execute: (context: OperationContext) => Promise<void>;
  check: () => OperationCheck;
}

export const DEFAULT_OPERATIONS: OperationName[] = [
  'run',
  'runLots',
  'add',
  'update',
  'select',
  'swapRows',
  'delete',
  'clear',
];

export const operationNames = new Set<OperationName>(DEFAULT_OPERATIONS);

export function parseOperations(value: string | null): OperationName[] {
  if (!value) {
    return DEFAULT_OPERATIONS;
  }

  return value.split(',').map((rawName) => {
    const normalized = normalizeOperationName(rawName.trim());

    if (!operationNames.has(normalized)) {
      throw new Error(
        `未知 benchmark 操作: ${rawName}。支持项: ${DEFAULT_OPERATIONS.join(
          ', '
        )}`
      );
    }

    return normalized;
  });
}

export const operations: Record<OperationName, BenchmarkOperation> = {
  run: {
    name: 'run',
    prepare: async (context) => {
      await clickButton('clear', context);
    },
    execute: async (context) => {
      await clickButton('run', context);
      await context.waitForCondition(() => getRowCount() === 1000);
    },
    check: () => checkRowCount(1000),
  },
  runLots: {
    name: 'runLots',
    prepare: async (context) => {
      await clickButton('clear', context);
    },
    execute: async (context) => {
      await clickButton('runlots', context);
      await context.waitForCondition(() => getRowCount() === 10000);
    },
    check: () => checkRowCount(10000),
  },
  add: {
    name: 'add',
    prepare: async (context) => {
      await clickButton('run', context);
    },
    execute: async (context) => {
      await clickButton('add', context);
      await context.waitForCondition(() => getRowCount() === 2000);
    },
    check: () => checkRowCount(2000),
  },
  update: {
    name: 'update',
    prepare: async (context) => {
      await clickButton('run', context);
      updateState.firstLabel = getRowLabel(1);
    },
    execute: async (context) => {
      await clickButton('update', context);
      await context.waitForCondition(
        () =>
          Boolean(updateState.firstLabel) &&
          getRowLabel(1) === `${updateState.firstLabel} !!!`
      );
    },
    check: () => {
      const firstLabel = getRowLabel(1);

      return {
        ok:
          Boolean(updateState.firstLabel) &&
          firstLabel === `${updateState.firstLabel} !!!`,
        details: {
          firstLabel,
          previousFirstLabel: updateState.firstLabel,
        },
      };
    },
  },
  select: {
    name: 'select',
    prepare: async (context) => {
      await clickButton('run', context);
      selectState.firstId = getRowId(1);
    },
    execute: async (context) => {
      await clickFirstRowLabel(context);
      await context.waitForCondition(
        () => document.querySelector('tbody tr.danger') !== null
      );
    },
    check: () => {
      const selectedRow = document.querySelector('tbody tr.danger');

      return {
        ok:
          selectedRow !== null &&
          getRowIdFromElement(selectedRow) === selectState.firstId,
        details: {
          selectedId: selectedRow ? getRowIdFromElement(selectedRow) : null,
          expectedId: selectState.firstId,
          selectedCount: document.querySelectorAll('tbody tr.danger').length,
        },
      };
    },
  },
  swapRows: {
    name: 'swapRows',
    prepare: async (context) => {
      await clickButton('run', context);
      swapState.secondId = getRowId(2);
      swapState.targetId = getRowId(999);
    },
    execute: async (context) => {
      await clickButton('swaprows', context);
      await context.waitForCondition(
        () =>
          getRowId(2) === swapState.targetId &&
          getRowId(999) === swapState.secondId
      );
    },
    check: () => {
      const secondId = getRowId(2);
      const targetId = getRowId(999);

      return {
        ok: secondId === swapState.targetId && targetId === swapState.secondId,
        details: {
          secondId,
          targetId,
          previousSecondId: swapState.secondId,
          previousTargetId: swapState.targetId,
        },
      };
    },
  },
  delete: {
    name: 'delete',
    prepare: async (context) => {
      await clickButton('run', context);
      deleteState.firstId = getRowId(1);
    },
    execute: async (context) => {
      await clickFirstDeleteButton(context);
      await context.waitForCondition(() => getRowCount() === 999);
    },
    check: () => {
      const firstId = getRowId(1);

      return {
        ok: getRowCount() === 999 && firstId !== deleteState.firstId,
        details: {
          rowCount: getRowCount(),
          firstId,
          deletedId: deleteState.firstId,
        },
      };
    },
  },
  clear: {
    name: 'clear',
    prepare: async (context) => {
      await clickButton('run', context);
    },
    execute: async (context) => {
      await clickButton('clear', context);
      await context.waitForCondition(() => getRowCount() === 0);
    },
    check: () => checkRowCount(0),
  },
};

const updateState: { firstLabel: string | null } = {
  firstLabel: null,
};
const selectState: { firstId: string | null } = {
  firstId: null,
};
const swapState: { secondId: string | null; targetId: string | null } = {
  secondId: null,
  targetId: null,
};
const deleteState: { firstId: string | null } = {
  firstId: null,
};

async function clickButton(id: string, context: OperationContext) {
  const button = document.getElementById(id) as HTMLButtonElement | null;

  if (!button) {
    throw new Error(`未找到 benchmark 按钮: #${id}`);
  }

  button.click();
  await context.waitForStableDom();
}

async function clickFirstRowLabel(context: OperationContext) {
  const label = document.querySelector<HTMLAnchorElement>(
    'tbody tr:first-child td:nth-child(2) a'
  );

  if (!label) {
    throw new Error('未找到首行选择链接');
  }

  label.click();
  await context.waitForStableDom();
}

async function clickFirstDeleteButton(context: OperationContext) {
  const button = document.querySelector<HTMLAnchorElement>(
    'tbody tr:first-child td:nth-child(3) a'
  );

  if (!button) {
    throw new Error('未找到首行删除链接');
  }

  button.click();
  await context.waitForStableDom();
}

function normalizeOperationName(name: string): OperationName {
  const aliases: Record<string, OperationName> = {
    run: 'run',
    runlots: 'runLots',
    runLots: 'runLots',
    add: 'add',
    update: 'update',
    select: 'select',
    swaprows: 'swapRows',
    swapRows: 'swapRows',
    delete: 'delete',
    remove: 'delete',
    clear: 'clear',
  };

  return aliases[name] ?? (name as OperationName);
}

function checkRowCount(expected: number): OperationCheck {
  const rowCount = getRowCount();

  return {
    ok: rowCount === expected,
    details: {
      rowCount,
      expected,
    },
  };
}

function getRowCount() {
  return document.querySelectorAll('tbody tr').length;
}

function getRowId(index: number) {
  const row = document.querySelector(`tbody tr:nth-child(${index})`);
  return row ? getRowIdFromElement(row) : null;
}

function getRowIdFromElement(row: Element) {
  return row.querySelector('td:first-child')?.textContent?.trim() ?? null;
}

function getRowLabel(index: number) {
  return (
    document
      .querySelector(`tbody tr:nth-child(${index}) td:nth-child(2) a`)
      ?.textContent?.trim() ?? null
  );
}
