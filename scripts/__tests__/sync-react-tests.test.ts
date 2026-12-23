import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, relative } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { REACT_18_BASELINE } from '../react-18-tests/manifest.js';
import { REACT_19_BASELINE } from '../react-19-tests/manifest.js';
import {
  assertReact18Commit,
  assertReact19Commit,
  copySelectedReact18Sources,
  copySelectedReact19Sources,
} from '../sync-react-tests.js';

const temporaryRoots: string[] = [];

function createTemporaryDirectory(name: string) {
  const directory = join(
    tmpdir(),
    `vuact-${name}-${process.pid}-${temporaryRoots.length}`
  );
  rmSync(directory, { recursive: true, force: true });
  mkdirSync(directory, { recursive: true });
  temporaryRoots.push(directory);
  return directory;
}

function writeUpstreamTest(
  reactRootDir: string,
  packageName: string,
  fileName: string
) {
  const directory = join(
    reactRootDir,
    'packages',
    packageName,
    'src',
    '__tests__'
  );
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, fileName), `// ${packageName}/${fileName}\n`);
}

function listRelativeFiles(root: string, directory = root): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory()
      ? listRelativeFiles(root, path)
      : [relative(root, path)];
  });
}

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

describe('React 19 upstream test synchronization', () => {
  it('pins the approved stable React baseline', () => {
    expect(REACT_19_BASELINE).toEqual({
      repository: 'https://github.com/facebook/react.git',
      tag: 'v19.3.1',
      commit: '61aa00df822d0eb76d0362eb8b6fdd3527693efe',
    });
  });

  it('copies only selected upstream sources into staging', () => {
    const reactRootDir = createTemporaryDirectory('react-upstream');
    const stagingRoot = createTemporaryDirectory('react-staging');

    writeUpstreamTest(reactRootDir, 'react-reconciler', 'ReactUse-test.js');
    writeUpstreamTest(
      reactRootDir,
      'react-reconciler',
      'ReactAsyncActions-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-reconciler',
      'ReactDeferredValue-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-reconciler',
      'useEffectEvent-test.js'
    );
    writeUpstreamTest(reactRootDir, 'react-reconciler', 'useMemoCache-test.js');
    writeUpstreamTest(
      reactRootDir,
      'react-reconciler',
      'ReactOwnerStacks-test.js'
    );
    writeUpstreamTest(reactRootDir, 'react-dom', 'ReactDOMForm-test.js');
    writeUpstreamTest(reactRootDir, 'react-dom', 'refs-test.js');
    writeUpstreamTest(reactRootDir, 'react-dom', 'ReactDOMBrowser-test.js');
    writeUpstreamTest(reactRootDir, 'react-dom', 'ReactDOMActivity-test.js');
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactDOMFragmentRefs-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactDOMViewTransition-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactDOMSingletonComponents-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactDOMFragmentRefsDocument-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactDOMHostComponentTransitions-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactClassComponentPropResolutionFizz-test.js'
    );
    writeUpstreamTest(reactRootDir, 'react-dom', 'ReactDOMUseId-test.js');
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactServerRendering-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactDOMFizzStaticNode-test.js'
    );
    writeUpstreamTest(reactRootDir, 'react-dom', 'ReactDOMFizzStatic-test.js');
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactDOMFizzStaticBrowser-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactDOMFizzServerBrowser-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactDOMFizzServerNode-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactDOMFizzDeferredValue-test.js'
    );
    writeUpstreamTest(reactRootDir, 'react-dom', 'ReactDOMFizzForm-test.js');
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactDOMFizzSuppressHydrationWarning-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactDOMFizzSuspenseList-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactDOMFizzServerEdge-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactDOMFizzViewTransition-test.js'
    );
    writeUpstreamTest(reactRootDir, 'react-dom', 'ReactDOMRoot-test.js');
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactServerRenderingHydration-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-dom',
      'ReactDOMComponentTree-test.js'
    );
    writeUpstreamTest(reactRootDir, 'react-dom', 'ReactDOMOption-test.js');
    writeUpstreamTest(reactRootDir, 'react-dom', 'ReactDOMSVG-test.js');
    writeUpstreamTest(reactRootDir, 'react-dom', 'ReactDOMHooks-test.js');
    writeUpstreamTest(
      reactRootDir,
      'react-reconciler',
      'ReactFragment-test.js'
    );
    writeUpstreamTest(reactRootDir, 'react-reconciler', 'ReactMemo-test.js');
    writeUpstreamTest(
      reactRootDir,
      'react-reconciler',
      'ReactTopLevelText-test.js'
    );
    writeUpstreamTest(
      reactRootDir,
      'react-reconciler',
      'ReactTopLevelFragment-test.js'
    );
    writeUpstreamTest(reactRootDir, 'react-dom', 'Unsupported-test.js');

    copySelectedReact19Sources({ reactRootDir, stagingRoot });

    expect(listRelativeFiles(stagingRoot).sort()).toEqual([
      'react-dom/ReactClassComponentPropResolutionFizz-test.ts',
      'react-dom/ReactDOMActivity-test.ts',
      'react-dom/ReactDOMBrowser-test.ts',
      'react-dom/ReactDOMComponentTree-test.ts',
      'react-dom/ReactDOMFizzDeferredValue-test.ts',
      'react-dom/ReactDOMFizzForm-test.ts',
      'react-dom/ReactDOMFizzServerBrowser-test.ts',
      'react-dom/ReactDOMFizzServerEdge-test.ts',
      'react-dom/ReactDOMFizzServerNode-test.ts',
      'react-dom/ReactDOMFizzStatic-test.ts',
      'react-dom/ReactDOMFizzStaticBrowser-test.ts',
      'react-dom/ReactDOMFizzStaticNode-test.ts',
      'react-dom/ReactDOMFizzSuppressHydrationWarning-test.ts',
      'react-dom/ReactDOMFizzSuspenseList-test.ts',
      'react-dom/ReactDOMFizzViewTransition-test.ts',
      'react-dom/ReactDOMForm-test.ts',
      'react-dom/ReactDOMFragmentRefs-test.ts',
      'react-dom/ReactDOMFragmentRefsDocument-test.ts',
      'react-dom/ReactDOMHooks-test.ts',
      'react-dom/ReactDOMHostComponentTransitions-test.ts',
      'react-dom/ReactDOMOption-test.ts',
      'react-dom/ReactDOMRoot-test.ts',
      'react-dom/ReactDOMSVG-test.ts',
      'react-dom/ReactDOMSingletonComponents-test.ts',
      'react-dom/ReactDOMUseId-test.ts',
      'react-dom/ReactDOMViewTransition-test.ts',
      'react-dom/ReactServerRendering-test.ts',
      'react-dom/ReactServerRenderingHydration-test.ts',
      'react-dom/refs-test.ts',
      'react-reconciler/ReactAsyncActions-test.ts',
      'react-reconciler/ReactDeferredValue-test.ts',
      'react-reconciler/ReactFragment-test.ts',
      'react-reconciler/ReactMemo-test.ts',
      'react-reconciler/ReactOwnerStacks-test.ts',
      'react-reconciler/ReactTopLevelFragment-test.ts',
      'react-reconciler/ReactTopLevelText-test.ts',
      'react-reconciler/ReactUse-test.ts',
      'react-reconciler/useEffectEvent-test.ts',
      'react-reconciler/useMemoCache-test.ts',
    ]);
    expect(existsSync(join(stagingRoot, 'react-dom/Unsupported-test.ts'))).toBe(
      false
    );
  });

  it('rejects an upstream checkout at the wrong commit', () => {
    expect(() => assertReact19Commit('deadbeef')).toThrow(
      `React 19 commit mismatch: expected ${REACT_19_BASELINE.commit}, received deadbeef`
    );
  });
});

describe('React 18 upstream test synchronization', () => {
  it('copies React 18 sources only into staging', () => {
    const reactRootDir = createTemporaryDirectory('react-18-upstream');
    const allowedStagingRoot = createTemporaryDirectory('react-18-staging');
    const stagingRoot = join(allowedStagingRoot, 'selected');

    writeUpstreamTest(reactRootDir, 'react', 'ReactChildren-test.js');
    writeUpstreamTest(reactRootDir, 'react-dom', 'ReactDOM-test.js');
    writeUpstreamTest(
      reactRootDir,
      'react-reconciler',
      'ReactFragment-test.js'
    );

    copySelectedReact18Sources({
      reactRootDir,
      stagingRoot,
      allowedStagingRoot,
    });

    expect(listRelativeFiles(stagingRoot).sort()).toEqual([
      'react-dom/ReactDOM-test.js',
      'react-reconciler/ReactFragment-test.js',
      'react/ReactChildren-test.js',
    ]);
  });

  it('rejects a React 18 staging path outside the allowed root before deleting it', () => {
    const reactRootDir = createTemporaryDirectory('react-18-unsafe-upstream');
    const allowedStagingRoot = createTemporaryDirectory(
      'react-18-allowed-staging'
    );
    const protectedRoot = createTemporaryDirectory('react-18-protected');
    const marker = join(protectedRoot, 'keep.txt');
    writeFileSync(marker, 'keep');

    expect(() =>
      copySelectedReact18Sources({
        reactRootDir,
        stagingRoot: protectedRoot,
        allowedStagingRoot,
      })
    ).toThrow('Unsafe React 18 staging path');
    expect(existsSync(marker)).toBe(true);
  });

  it('rejects an upstream checkout at the wrong commit', () => {
    expect(() => assertReact18Commit('deadbeef')).toThrow(
      `React 18 commit mismatch: expected ${REACT_18_BASELINE.commit}, received deadbeef`
    );
  });
});
