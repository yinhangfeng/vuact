export const DEFAULT_FRAMEWORK = 'keyed/react-hooks-use-transition';

const frameworkLoaders = {
  'keyed/react-hooks': () =>
    import('../js-framework-benchmark/frameworks/keyed/react-hooks/src/main.jsx'),
  'keyed/react-classes': () =>
    import('../js-framework-benchmark/frameworks/keyed/react-classes/src/main.jsx'),
  'keyed/react-hooks-use-transition': () =>
    import('../js-framework-benchmark/frameworks/keyed/react-hooks-use-transition/src/main.jsx'),
  'keyed/react-redux': () =>
    import('../js-framework-benchmark/frameworks/keyed/react-redux/src/main.jsx'),
  'keyed/react-redux-hooks': () =>
    import('../js-framework-benchmark/frameworks/keyed/react-redux-hooks/src/main.jsx'),
  'keyed/react-redux-hooks-immutable': () =>
    import('../js-framework-benchmark/frameworks/keyed/react-redux-hooks-immutable/src/main.jsx'),
  'keyed/react-mobx': () =>
    import('../js-framework-benchmark/frameworks/keyed/react-mobX/src/Main.jsx'),
} satisfies Record<string, () => Promise<unknown>>;

export type FrameworkName = keyof typeof frameworkLoaders;

export const supportedFrameworks = Object.keys(
  frameworkLoaders
) as FrameworkName[];

export function normalizeFrameworkName(name: string | null): FrameworkName {
  const normalized = (name ?? DEFAULT_FRAMEWORK).toLowerCase();

  if (isSupportedFramework(normalized)) {
    return normalized;
  }

  throw new Error(
    `未知 benchmark framework: ${normalized}。支持项: ${supportedFrameworks.join(
      ', '
    )}`
  );
}

export function isSupportedFramework(name: string): name is FrameworkName {
  return Object.prototype.hasOwnProperty.call(frameworkLoaders, name);
}

export async function loadFramework(name: FrameworkName) {
  return await frameworkLoaders[name]();
}
