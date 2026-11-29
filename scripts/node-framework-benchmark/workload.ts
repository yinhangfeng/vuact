import type { HostSnapshot } from './host';
import { collectText, findElementsByType } from './host';

export const DEFAULT_OPERATIONS = [
  'run',
  'add',
  'update',
  'select',
  'delete',
  'clear',
] as const;

export type BenchmarkOperation = (typeof DEFAULT_OPERATIONS)[number];

export interface BenchmarkRow {
  id: number;
  label: string;
}

export interface BenchmarkState {
  data: BenchmarkRow[];
  selected: number | null;
  nextId: number;
  seed: number;
}

export type BenchmarkAction =
  | { type: 'run'; count?: number }
  | { type: 'add'; count?: number }
  | { type: 'update' }
  | { type: 'select'; id: number }
  | { type: 'delete'; id: number }
  | { type: 'clear' }
  | { type: 'swapRows' };

export interface OperationCheck {
  name: string;
  ok: boolean;
  expected?: unknown;
  actual?: unknown;
  message?: string;
}

export interface OperationCheckContext {
  expectedRows?: number;
  selectedId?: number;
  deletedId?: number;
}

export interface WorkloadController {
  state?: BenchmarkState;
  dispatch?: (action: BenchmarkAction) => void;
}

export interface ReactLike {
  createElement(type: any, props?: any, ...children: any[]): any;
  memo<T>(component: T, compare?: any): T;
  useReducer<S, A>(
    reducer: (state: S, action: A) => S,
    initialState: S
  ): [S, (action: A) => void];
}

export interface RowProps {
  row: BenchmarkRow;
  selected: boolean;
  dispatch: (action: BenchmarkAction) => void;
}

const adjectives = [
  'pretty',
  'large',
  'big',
  'small',
  'tall',
  'short',
  'long',
  'handsome',
  'plain',
  'quaint',
  'clean',
  'elegant',
  'easy',
  'angry',
  'crazy',
  'helpful',
  'mushy',
  'odd',
  'unsightly',
  'adorable',
];
const colours = [
  'red',
  'yellow',
  'blue',
  'green',
  'pink',
  'brown',
  'purple',
  'white',
  'black',
  'orange',
];
const nouns = [
  'table',
  'burger',
  'sandwich',
  'car',
  'keyboard',
  'mouse',
  'chair',
  'house',
  'bbq',
  'desk',
  'shirt',
  'cookie',
];

export function createInitialState({
  seed = 1,
}: { seed?: number } = {}): BenchmarkState {
  return {
    data: [],
    selected: null,
    nextId: 1,
    seed,
  };
}

export function buildRows({
  count,
  startId,
  seed,
}: {
  count: number;
  startId: number;
  seed: number;
}): BenchmarkRow[] {
  const rows: BenchmarkRow[] = [];
  for (let index = 0; index < count; index += 1) {
    const id = startId + index;
    const offset = seed + id - 2;
    rows.push({
      id,
      label: `${pick(adjectives, offset)} ${pick(colours, offset)} ${pick(
        nouns,
        offset
      )}`,
    });
  }
  return rows;
}

export function reduceState(
  state: BenchmarkState,
  action: BenchmarkAction
): BenchmarkState {
  switch (action.type) {
    case 'run': {
      const count = action.count ?? 1000;
      return {
        ...state,
        data: buildRows({ count, startId: 1, seed: state.seed }),
        selected: null,
        nextId: count + 1,
      };
    }
    case 'add': {
      const count = action.count ?? 1000;
      return {
        ...state,
        data: [
          ...state.data,
          ...buildRows({ count, startId: state.nextId, seed: state.seed }),
        ],
        nextId: state.nextId + count,
      };
    }
    case 'update':
      return {
        ...state,
        data: state.data.map((row, index) =>
          index % 10 === 0 ? { ...row, label: `${row.label} !!!` } : row
        ),
      };
    case 'select':
      return {
        ...state,
        selected: action.id,
      };
    case 'delete':
      return {
        ...state,
        data: state.data.filter((row) => row.id !== action.id),
        selected: state.selected === action.id ? null : state.selected,
      };
    case 'clear':
      return {
        ...state,
        data: [],
        selected: null,
      };
    case 'swapRows': {
      if (state.data.length <= 998) {
        return state;
      }
      const data = [...state.data];
      const second = data[1]!;
      data[1] = data[998]!;
      data[998] = second;
      return {
        ...state,
        data,
      };
    }
  }
}

export function createBenchmarkComponents(React: ReactLike) {
  const Row = React.memo(function Row({ row, selected, dispatch }: RowProps) {
    return React.createElement(
      'tr',
      {
        'data-id': String(row.id),
        className: selected ? 'danger' : '',
      },
      React.createElement('td', { className: 'col-md-1' }, String(row.id)),
      React.createElement(
        'td',
        { className: 'col-md-4' },
        React.createElement(
          'a',
          {
            onClick: () => dispatch({ type: 'select', id: row.id }),
          },
          row.label
        )
      ),
      React.createElement(
        'td',
        { className: 'col-md-1' },
        React.createElement(
          'button',
          {
            'aria-label': `remove-${row.id}`,
            onClick: () => dispatch({ type: 'delete', id: row.id }),
          },
          'x'
        )
      )
    );
  });

  function Main({
    initialState,
    controller,
  }: {
    initialState: BenchmarkState;
    controller: WorkloadController;
  }) {
    const [state, dispatch] = React.useReducer(reduceState, initialState);
    controller.state = state;
    controller.dispatch = dispatch;

    return React.createElement(
      'div',
      { id: 'main' },
      React.createElement(
        'div',
        { className: 'actions' },
        DEFAULT_OPERATIONS.map((operation) =>
          React.createElement(
            'button',
            {
              key: operation,
              id: `btn-${operation}`,
              onClick: () => dispatch(actionForOperation(operation, state)),
            },
            operation
          )
        )
      ),
      React.createElement(
        'table',
        { className: 'table table-hover table-striped test-data' },
        React.createElement(
          'tbody',
          null,
          state.data.map((row) =>
            React.createElement(Row as any, {
              key: row.id,
              row,
              selected: state.selected === row.id,
              dispatch,
            })
          )
        )
      )
    );
  }

  return { Main, Row };
}

export function createBenchmarkElement(
  React: ReactLike,
  input: {
    initialState: BenchmarkState;
    controller: WorkloadController;
  }
) {
  const { Main } = createBenchmarkComponents(React);
  return React.createElement(Main, input);
}

export function actionForOperation(
  operation: BenchmarkOperation,
  state: BenchmarkState
): BenchmarkAction {
  switch (operation) {
    case 'run':
      return { type: 'run' };
    case 'add':
      return { type: 'add' };
    case 'update':
      return { type: 'update' };
    case 'select':
      return { type: 'select', id: state.data[0]?.id ?? 1 };
    case 'delete':
      return { type: 'delete', id: state.data[0]?.id ?? 1 };
    case 'clear':
      return { type: 'clear' };
  }
}

export function checkOperation(
  operation: BenchmarkOperation,
  snapshot: HostSnapshot,
  context: OperationCheckContext
): OperationCheck[] {
  const rows = findElementsByType(snapshot, 'tr');
  switch (operation) {
    case 'run':
    case 'add':
    case 'clear':
    case 'delete':
      return [
        {
          name: 'row-count',
          ok: rows.length === context.expectedRows,
          expected: context.expectedRows,
          actual: rows.length,
        },
      ];
    case 'select': {
      const selected = rows.find((row) => {
        const className = `${row.props.class ?? row.props.className ?? ''}`;
        return className.includes('danger');
      });
      return [
        {
          name: 'selected-row',
          ok: selected?.props['data-id'] === String(context.selectedId),
          expected: context.selectedId,
          actual: selected ? Number(selected.props['data-id']) : null,
        },
      ];
    }
    case 'update': {
      const firstRowText = rows[0] ? collectText(rows[0]) : '';
      return [
        {
          name: 'first-row-updated',
          ok: firstRowText.includes('!!!'),
          expected: '!!!',
          actual: firstRowText,
        },
      ];
    }
  }
}

export function operationExpectedRows(operation: BenchmarkOperation) {
  switch (operation) {
    case 'run':
    case 'update':
    case 'select':
      return 1000;
    case 'add':
      return 2000;
    case 'delete':
      return 999;
    case 'clear':
      return 0;
  }
}

export function shouldPrepareWithRun(operation: BenchmarkOperation) {
  return operation !== 'run';
}

function pick(values: string[], offset: number) {
  return values[((offset % values.length) + values.length) % values.length]!;
}
