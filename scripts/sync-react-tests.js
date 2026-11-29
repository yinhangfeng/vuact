import { execFileSync } from 'child_process';
import { resolve, join, extname, dirname, isAbsolute, relative } from 'path';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';
import {
  REACT_19_BASELINE,
  REACT_19_SUITES,
} from './react-19-tests/manifest.js';
import {
  REACT_18_BASELINE,
  REACT_18_SOURCE_GROUPS,
} from './react-18-tests/manifest.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const reactRepoUrl = 'https://github.com/facebook/react.git';
const vuactTestsRootDir = resolve(__dirname, '../packages/vuact/src/__tests__');
const vuactDomTestsRootDir = resolve(
  __dirname,
  '../packages/vuact-dom/src/__tests__'
);

function cloneOrUpdate({ reactRootDir, reactBranch }) {
  if (!existsSync(reactRootDir)) {
    mkdirSync(dirname(reactRootDir), { recursive: true });
    execFileSync(
      'git',
      ['clone', '-b', reactBranch, reactRepoUrl, reactRootDir],
      {
        stdio: 'inherit',
      }
    );
  } else {
    execFileSync('git', ['fetch'], { cwd: reactRootDir, stdio: 'inherit' });
    execFileSync('git', ['checkout', reactBranch], {
      cwd: reactRootDir,
      stdio: 'inherit',
    });
    execFileSync('git', ['reset', '--hard', `origin/${reactBranch}`], {
      cwd: reactRootDir,
      stdio: 'inherit',
    });
  }
}

export function assertReact18Commit(actualCommit) {
  if (actualCommit !== REACT_18_BASELINE.commit) {
    throw new Error(
      `React 18 commit mismatch: expected ${REACT_18_BASELINE.commit}, received ${actualCommit}`
    );
  }
}

function checkoutReactBaseline(reactRootDir, baseline, assertCommit) {
  if (!existsSync(join(reactRootDir, '.git'))) {
    mkdirSync(dirname(reactRootDir), { recursive: true });
    execFileSync(
      'git',
      [
        'clone',
        '--filter=blob:none',
        '--no-checkout',
        baseline.repository,
        reactRootDir,
      ],
      { stdio: 'inherit' }
    );
  }

  execFileSync(
    'git',
    ['fetch', '--force', 'origin', `refs/tags/${baseline.tag}`],
    { cwd: reactRootDir, stdio: 'inherit' }
  );
  execFileSync('git', ['checkout', '--detach', baseline.commit], {
    cwd: reactRootDir,
    stdio: 'inherit',
  });
  const actualCommit = execFileSync('git', ['rev-parse', 'HEAD'], {
    cwd: reactRootDir,
    encoding: 'utf8',
  }).trim();
  assertCommit(actualCommit);
  return actualCommit;
}

export function assertReact19Commit(actualCommit) {
  if (actualCommit !== REACT_19_BASELINE.commit) {
    throw new Error(
      `React 19 commit mismatch: expected ${REACT_19_BASELINE.commit}, received ${actualCommit}`
    );
  }
}

function checkoutReact19(reactRootDir) {
  return checkoutReactBaseline(
    reactRootDir,
    REACT_19_BASELINE,
    assertReact19Commit
  );
}

function assertSafeStagingRoot(stagingRoot, allowedStagingRoot) {
  const resolvedStagingRoot = resolve(stagingRoot);
  const resolvedAllowedRoot = resolve(allowedStagingRoot);
  const relativePath = relative(resolvedAllowedRoot, resolvedStagingRoot);
  if (
    !relativePath ||
    relativePath.startsWith('..') ||
    isAbsolute(relativePath)
  ) {
    throw new Error(
      `Unsafe React 18 staging path: ${resolvedStagingRoot} must be inside ${resolvedAllowedRoot}`
    );
  }
}

export function copySelectedReact18Sources({
  reactRootDir,
  stagingRoot,
  allowedStagingRoot = resolve(__dirname, 'temp'),
}) {
  assertSafeStagingRoot(stagingRoot, allowedStagingRoot);
  rmSync(stagingRoot, { recursive: true, force: true });

  for (const group of REACT_18_SOURCE_GROUPS) {
    copyTests({
      src: resolve(
        reactRootDir,
        'packages',
        group.upstreamPackage,
        'src',
        '__tests__'
      ),
      dest: resolve(stagingRoot, group.stagingDirectory),
      excludes: [],
      transform: false,
    });
  }
}

function syncReact18Staging() {
  const reactRootDir = resolve(__dirname, 'temp/react-18');
  const stagingRoot = resolve(__dirname, 'temp/react-18-selected');
  const actualCommit = checkoutReactBaseline(
    reactRootDir,
    REACT_18_BASELINE,
    assertReact18Commit
  );
  copySelectedReact18Sources({ reactRootDir, stagingRoot });
  console.log(
    `Synced React ${REACT_18_BASELINE.tag} (${actualCommit}) sources to ${stagingRoot}`
  );
}

export function copySelectedReact19Sources({ reactRootDir, stagingRoot }) {
  rmSync(stagingRoot, { recursive: true, force: true });

  for (const suite of REACT_19_SUITES) {
    const source = resolve(
      reactRootDir,
      'packages',
      suite.packageName,
      'src',
      '__tests__',
      suite.sourceFile
    );
    const destination = resolve(
      stagingRoot,
      suite.packageName,
      suite.sourceFile
    );
    mkdirSync(dirname(destination), { recursive: true });
    copyTestFile({ src: source, dest: destination });
  }
}

function syncReact19Tests() {
  const reactRootDir = resolve(__dirname, 'temp/react-19');
  const stagingRoot = resolve(__dirname, 'temp/react-19-selected');
  const actualCommit = checkoutReact19(reactRootDir);
  copySelectedReact19Sources({ reactRootDir, stagingRoot });
  console.log(
    `Synced React ${REACT_19_BASELINE.tag} (${actualCommit}) sources to ${stagingRoot}`
  );
}

function syncReactTests() {
  const reactRootDir = resolve(__dirname, 'temp/react');
  const reactBranch = 'main';
  const nameSuffix = '';

  cloneOrUpdate({
    reactRootDir,
    reactBranch,
  });

  copyPackageTests({
    name: 'react',
    nameSuffix,
    reactRootDir,
    testsRootDir: vuactTestsRootDir,
    excludes: [
      'createReactClassIntegration-test.js',
      'ReactVersion-test.js',
      'ReactCoffeeScriptClass-test.coffee',
      'ReactMismatchedVersions-test.js',
      'testDefinitions',
      'ReactProfiler-test.internal.js',
      'ReactProfilerDevToolsIntegration-test.internal.js',
      'ReactClassEquivalence-test.js',
    ],
  });

  // copyTests({
  //   src: resolve(reactRootDir, 'packages/internal-test-utils'),
  //   dest: resolve(__dirname, '../test/react-internal-test-utils'),
  //   excludes: ['__tests__', 'package.json'],
  //   transform: false,
  // });
}

function syncReact18Tests() {
  const reactRootDir = resolve(__dirname, 'temp/react-18');
  const reactBranch = '18-3-1';
  const nameSuffix = '-18';

  cloneOrUpdate({
    reactRootDir,
    reactBranch,
  });

  copyPackageTests({
    name: 'react',
    nameSuffix,
    reactRootDir,
    testsRootDir: vuactTestsRootDir,
    excludes: [
      'createReactClassIntegration-test.js',
      'ReactVersion-test.js',
      'ReactCoffeeScriptClass-test.coffee',
      'ReactMismatchedVersions-test.js',
      'testDefinitions',
      'ReactProfiler-test.internal.js',
      'ReactProfilerDevToolsIntegration-test.internal.js',
      'ReactClassEquivalence-test.js',
    ],
  });

  copyPackageTests({
    name: 'react-dom',
    nameSuffix,
    reactRootDir,
    testsRootDir: vuactDomTestsRootDir,
    excludes: [],
  });

  copyPackageTests({
    name: 'react-reconciler',
    nameSuffix,
    reactRootDir,
    testsRootDir: vuactTestsRootDir,
    excludes: [],
  });

  // copyTests({
  //   src: resolve(reactRootDir, 'packages/internal-test-utils'),
  //   dest: resolve(__dirname, '../test/react-internal-test-utils'),
  //   excludes: ['__tests__', 'package.json'],
  //   transform: false,
  // });
}

function copyPackageTests({
  name,
  nameSuffix,
  reactRootDir,
  testsRootDir,
  excludes = [],
}) {
  const packageTestsDir = resolve(
    reactRootDir,
    `packages/${name}/src/__tests__`
  );
  const vuactTestsDir = resolve(testsRootDir, `${name}${nameSuffix}`);

  copyTests({
    src: packageTestsDir,
    dest: vuactTestsDir,
    excludes,
  });
}

function copyTests({ src, dest, excludes, transform }) {
  if (existsSync(dest)) {
    rmSync(dest, { recursive: true, force: true });
  }
  mkdirSync(dest, { recursive: true });
  const entries = readdirSync(src, {
    withFileTypes: true,
  });

  for (const entry of entries) {
    if (excludes.includes(entry.name)) {
      continue;
    }

    const childSrc = join(src, entry.name);
    const childDest = join(dest, entry.name);

    if (entry.isDirectory()) {
      copyTests({
        src: childSrc,
        dest: childDest,
        excludes,
        transform,
      });
    } else {
      copyTestFile({
        src: childSrc,
        dest: childDest,
        transform,
      });
    }
  }
}

function copyTestFile({ src, dest, transform = true }) {
  let content = readFileSync(src, 'utf8');
  const ext = extname(src).slice(1);

  if (
    transform &&
    ['js', 'jsx', 'ts', 'tsx'].includes(ext) &&
    !src.endsWith('.d.ts')
  ) {
    const isJsx = content.includes('/>') || content.includes('</');

    let newExt = ext;
    if (isJsx) {
      newExt = 'tsx';
    } else if (ext === 'js') {
      newExt = 'ts';
    } else if (ext === 'jsx') {
      newExt = 'tsx';
    }
    dest = dest.slice(0, -ext.length) + newExt;

    // content = content.replace(/jest\./g, 'vi.');
  }

  writeFileSync(dest, content);
}

function sync() {
  syncReactTests();
  syncReact18Tests();
}

function isMain(moduleUrl, entryPoint) {
  return Boolean(
    entryPoint &&
    fileURLToPath(moduleUrl) === fileURLToPath(pathToFileURL(entryPoint))
  );
}

if (isMain(import.meta.url, process.argv[1])) {
  if (process.argv.includes('--react18')) {
    syncReact18Staging();
  } else if (process.argv.includes('--react19')) {
    syncReact19Tests();
  } else {
    sync();
  }
}
