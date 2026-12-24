import fs from 'node:fs';
import path from 'node:path';
import pico from 'picocolors';
import semver from 'semver';
import enquirer from 'enquirer';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { exec } from './utils.js';
import { parseArgs } from 'node:util';

/**
 * @typedef {{
 *   name: string
 *   version: string
 *   dependencies?: { [dependenciesPackageName: string]: string }
 *   peerDependencies?: { [peerDependenciesPackageName: string]: string }
 * }} Package
 */

let versionUpdated = false;

const { prompt } = enquirer;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const { values: args, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    preid: {
      type: 'string',
    },
    dry: {
      type: 'boolean',
    },
    tag: {
      type: 'string',
    },
    skipBuild: {
      type: 'boolean',
    },
    skipTests: {
      type: 'boolean',
      default: false,
    },
    skipGit: {
      type: 'boolean',
    },
    skipPrompts: {
      type: 'boolean',
    },
    publish: {
      type: 'boolean',
      default: false,
    },
    publishOnly: {
      type: 'boolean',
    },
    registry: {
      type: 'string',
    },
    // 发哪个包：vuact（默认，行为与历史完全一致）| antd | mui。
    // port 的版本独立于 core，所以不能再用「所有 packages/ 一起 bump」的老路径。
    package: {
      type: 'string',
    },
    // tag 前缀：core 是 v，port 是 antd-v / mui-v（传 --package 时会自动推导）。
    'tag-prefix': {
      type: 'string',
    },
  },
});

const targetPackage = args.package || 'vuact';
if (!['vuact', 'antd', 'mui'].includes(targetPackage)) {
  throw new Error(
    `unknown --package: ${targetPackage}（可选 vuact | antd | mui）`
  );
}
const isCoreRelease = targetPackage === 'vuact';
const tagPrefix =
  args['tag-prefix'] || (isCoreRelease ? 'v' : `${targetPackage}-v`);

/**
 * 本次发版要改版本的包目录。
 * core：packages/ 下所有非 private 包（历史行为）
 * port：只有目标 port 自己（不动 core，也不动别的 port）
 */
const releaseDirs = isCoreRelease
  ? fs
      .readdirSync(path.resolve(__dirname, '../packages'))
      .filter((p) => {
        const pkgRoot = path.resolve(__dirname, '../packages', p);
        if (!fs.statSync(pkgRoot).isDirectory()) return false;
        const pkg = JSON.parse(
          fs.readFileSync(path.resolve(pkgRoot, 'package.json'), 'utf-8')
        );
        return !pkg.private;
      })
      .map((p) => path.resolve(__dirname, '../packages', p))
  : [path.resolve(__dirname, '../ports', targetPackage)];

const currentVersion = JSON.parse(
  fs.readFileSync(path.resolve(releaseDirs[0], 'package.json'), 'utf-8')
).version;
const currentPackageName = JSON.parse(
  fs.readFileSync(path.resolve(releaseDirs[0], 'package.json'), 'utf-8')
).name;

const preId = args.preid || semver.prerelease(currentVersion)?.[0];
const isDryRun = args.dry;
/** @type {boolean | undefined} */
let skipTests = args.skipTests;
const skipBuild = args.skipBuild;
const skipPrompts = args.skipPrompts || args.canary;
const skipGit = args.skipGit;

const packages = releaseDirs.map((dir) => path.basename(dir));

const keepThePackageName = (/** @type {string} */ pkgName) => pkgName;

/** @type {string[]} */
const skippedPackages = [];

/** @type {ReadonlyArray<import('semver').ReleaseType>} */
const versionIncrements = [
  'patch',
  'minor',
  'major',
  ...(preId
    ? /** @type {const} */ (['prepatch', 'preminor', 'premajor', 'prerelease'])
    : []),
];

const inc = (/** @type {import('semver').ReleaseType} */ i) =>
  semver.inc(currentVersion, i, typeof preId === 'string' ? preId : undefined);
const run = async (
  /** @type {string} */ bin,
  /** @type {ReadonlyArray<string>} */ args,
  /** @type {import('node:child_process').SpawnOptions} */ opts = {}
) => exec(bin, args, { stdio: 'inherit', ...opts });
const dryRun = async (
  /** @type {string} */ bin,
  /** @type {ReadonlyArray<string>} */ args,
  /** @type {import('node:child_process').SpawnOptions} */ opts = {}
) => console.log(pico.blue(`[dryrun] ${bin} ${args.join(' ')}`), opts);
const runIfNotDry = isDryRun ? dryRun : run;
const getPkgRoot = (/** @type {string} */ pkg) =>
  isCoreRelease
    ? path.resolve(__dirname, '../packages/' + pkg)
    : path.resolve(__dirname, '../ports/' + pkg);
const step = (/** @type {string} */ msg) => console.log(pico.cyan(msg));

async function main() {
  if (!(await isInSyncWithRemote())) {
    return;
  } else {
    console.log(`${pico.green(`✓`)} commit is up-to-date with remote.\n`);
  }

  let targetVersion = positionals[0];

  if (!targetVersion) {
    // no explicit version, offer suggestions
    /** @type {{ release: string }} */
    const { release } = await prompt({
      type: 'select',
      name: 'release',
      message: 'Select release type',
      choices: versionIncrements
        .map((i) => `${i} (${inc(i)})`)
        .concat(['custom']),
    });

    if (release === 'custom') {
      /** @type {{ version: string }} */
      const result = await prompt({
        type: 'input',
        name: 'version',
        message: 'Input custom version',
        initial: currentVersion,
      });
      targetVersion = result.version;
    } else {
      targetVersion = release.match(/\((.*)\)/)?.[1] ?? '';
    }
  }

  // @ts-expect-error
  if (versionIncrements.includes(targetVersion)) {
    // @ts-expect-error
    targetVersion = inc(targetVersion);
  }

  if (!semver.valid(targetVersion)) {
    throw new Error(`invalid target version: ${targetVersion}`);
  }

  if (skipPrompts) {
    step(`Releasing ${tagPrefix}${targetVersion}...`);
  } else {
    /** @type {{ yes: boolean }} */
    const { yes: confirmRelease } = await prompt({
      type: 'confirm',
      name: 'yes',
      message: `Releasing ${tagPrefix}${targetVersion}. Confirm?`,
    });

    if (!confirmRelease) {
      return;
    }
  }

  await runTestsIfNeeded();

  // update all package versions and inter-dependencies
  step('\nUpdating cross dependencies...');
  updateVersions(targetVersion);
  versionUpdated = true;

  // generate changelog
  // step('\nGenerating changelog...');
  // await run(`pnpm`, ['run', 'changelog']);

  // if (!skipPrompts) {
  //   /** @type {{ yes: boolean }} */
  //   const { yes: changelogOk } = await prompt({
  //     type: 'confirm',
  //     name: 'yes',
  //     message: `Changelog generated. Does it look good?`,
  //   });

  //   if (!changelogOk) {
  //     return;
  //   }
  // }

  // update pnpm-lock.yaml
  // step('\nUpdating lockfile...');
  // await run(`pnpm`, ['install', '--prefer-offline']);

  if (!skipGit) {
    const { stdout } = await run('git', ['diff'], { stdio: 'pipe' });
    if (stdout) {
      step('\nCommitting changes...');
      await runIfNotDry('git', ['add', '-A']);
      await runIfNotDry('git', [
        'commit',
        '-m',
        `release: ${tagPrefix}${targetVersion}`,
        '--no-verify',
      ]);
    } else {
      console.log('No changes to commit.');
    }
  }

  // publish packages
  if (args.publish) {
    await buildPackages();
    await publishPackages(targetVersion);
  }

  // push to GitHub
  if (!skipGit) {
    step('\nPushing to GitHub...');
    // 顺序很关键：**先推分支、再推 tag**。tag 若指向一个还没推到远端的 commit，
    // CI checkout 会拿不到代码，release workflow 必然失败（而且 tag 已经存在，
    // 重发还得先删 tag）。
    await ensureBranchPushed();
    const tagName = `${tagPrefix}${targetVersion}`;
    await runIfNotDry('git', ['tag', tagName]);
    await runIfNotDry('git', ['push', 'origin', `refs/tags/${tagName}`]);
  }

  if (!args.publish) {
    console.log(
      pico.yellow(
        '\nRelease will be done via GitHub Actions.\n' +
          'Check status at https://github.com/yinhangfeng/vuact/actions/workflows/' +
          (isCoreRelease ? 'release.yaml' : 'release-ports.yaml')
      )
    );
  }

  if (isDryRun) {
    console.log(`\nDry run finished - run git diff to see package changes.`);
  }

  if (skippedPackages.length) {
    console.log(
      pico.yellow(
        `The following packages are skipped and NOT published:\n- ${skippedPackages.join(
          '\n- '
        )}`
      )
    );
  }
  console.log();
}

async function runTestsIfNeeded() {
  if (!skipTests) {
    step('Checking CI status for HEAD...');
    let isCIPassed = await getCIResult();
    skipTests ||= isCIPassed;

    if (isCIPassed) {
      if (!skipPrompts) {
        /** @type {{ yes: boolean }} */
        const { yes: promptSkipTests } = await prompt({
          type: 'confirm',
          name: 'yes',
          message: `CI for this commit passed. Skip local tests?`,
        });
        skipTests = promptSkipTests;
      } else {
        skipTests = true;
      }
    } else if (skipPrompts) {
      throw new Error(
        'CI for the latest commit has not passed yet. ' +
          'Only run the release workflow after the CI has passed.'
      );
    }
  }

  if (!skipTests) {
    step('\nRunning tests...');
    if (!isDryRun) {
      await run('pnpm', ['run', 'test']);
    } else {
      console.log(`Skipped (dry run)`);
    }
  } else {
    step('Tests skipped.');
  }
}

async function getCIResult() {
  return false;
  // TODO
  try {
    const sha = await getSha();
    const res = await fetch(
      `https://api.github.com/repos/yinhangfeng/vuact/actions/runs?head_sha=${sha}` +
        `&status=success&exclude_pull_requests=true`
    );
    /** @type {{ workflow_runs: ({ name: string, conclusion: string })[] }} */
    const data = await res.json();
    return data.workflow_runs.some(({ name, conclusion }) => {
      return name === 'ci' && conclusion === 'success';
    });
  } catch {
    console.error('Failed to get CI status for current commit.');
    return false;
  }
}

async function isInSyncWithRemote() {
  return true;
  // TODO
  try {
    const branch = await getBranch();
    const res = await fetch(
      `https://api.github.com/repos/yinhangfeng/vuact/commits/${branch}?per_page=1`
    );
    const data = await res.json();
    if (data.sha === (await getSha())) {
      return true;
    } else {
      /** @type {{ yes: boolean }} */
      const { yes } = await prompt({
        type: 'confirm',
        name: 'yes',
        message: pico.red(
          `Local HEAD is not up-to-date with remote. Are you sure you want to continue?`
        ),
      });
      return yes;
    }
  } catch {
    console.error(
      pico.red('Failed to check whether local HEAD is up-to-date with remote.')
    );
    return false;
  }
}

/**
 * 确认当前 commit 已经在远端分支上。
 *
 * tag 指向的 commit 若不在远端，release workflow 的 `actions/checkout` 会取不到
 * 代码（或者取到的是 tag 自身无法解析的父提交），发布必然失败、且 tag 已占位。
 * 因此这里先检查 `@{u}..HEAD` 是否有未推送提交，必要时提示/自动先推分支。
 */
async function ensureBranchPushed() {
  let ahead = 0;
  try {
    const { stdout } = await exec(
      'git',
      ['rev-list', '--count', '@{u}..HEAD'],
      {
        stdio: 'pipe',
      }
    );
    ahead = Number(String(stdout).trim() || '0');
  } catch {
    // 没有 upstream（新建分支 / detached HEAD）：交给用户确认。
    console.log(
      pico.yellow(
        '⚠️  当前分支没有 upstream，无法自动确认 commit 是否已推送到远端。'
      )
    );
    if (skipPrompts || isDryRun) return;
    /** @type {{ yes: boolean }} */
    const { yes } = await prompt({
      type: 'confirm',
      name: 'yes',
      message: '继续打 tag？（请确认 commit 已在远端）',
    });
    if (!yes) throw new Error('aborted: commit 可能不在远端');
    return;
  }

  if (ahead === 0) {
    console.log(`${pico.green('✓')} 分支已与远端同步（无未推送 commit）。`);
    return;
  }

  // 先把分支推上去再打 tag —— 这是本脚本对顺序的唯一要求。
  step(`\n检测到 ${ahead} 个未推送 commit，先推送分支...`);
  if (skipPrompts || isDryRun) {
    await runIfNotDry('git', ['push']);
    return;
  }
  /** @type {{ yes: boolean }} */
  const { yes } = await prompt({
    type: 'confirm',
    name: 'yes',
    message: `当前分支有 ${ahead} 个未推送 commit，现在推送分支？tag 必须指向已在远端的 commit。`,
  });
  if (!yes) {
    throw new Error(
      'aborted: 请先 git push 分支，再打 tag（否则 CI checkout 取不到代码）'
    );
  }
  await runIfNotDry('git', ['push']);
}

async function getSha() {
  return (await exec('git', ['rev-parse', 'HEAD'])).stdout;
}

async function getBranch() {
  return (await exec('git', ['rev-parse', '--abbrev-ref', 'HEAD'])).stdout;
}

/**
 * @param {string} version
 * @param {(pkgName: string) => string} getNewPackageName
 */
function updateVersions(version, getNewPackageName = keepThePackageName) {
  // 1. update root package.json —— 只有 core 发版才动根版本；
  //    port 的版本与仓库根版本解耦，改根版本会让 lockfile 无谓抖动。
  if (isCoreRelease) {
    updatePackage(path.resolve(__dirname, '..'), version, getNewPackageName);
  }
  // 2. update target packages
  packages.forEach((p) =>
    updatePackage(getPkgRoot(p), version, getNewPackageName)
  );
}

/**
 * @param {string} pkgRoot
 * @param {string} version
 * @param {(pkgName: string) => string} getNewPackageName
 */
function updatePackage(pkgRoot, version, getNewPackageName) {
  const pkgPath = path.resolve(pkgRoot, 'package.json');
  /** @type {Package} */
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
  pkg.name = getNewPackageName(pkg.name);
  pkg.version = version;
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
}

// /**
//  * @param {Package} pkg
//  * @param {'dependencies' | 'peerDependencies'} depType
//  * @param {string} version
//  * @param {(pkgName: string) => string} getNewPackageName
//  */
// function updateDeps(pkg, depType, version, getNewPackageName) {
//   const deps = pkg[depType];
//   if (!deps) return;
//   Object.keys(deps).forEach((dep) => {
//     if (isCorePackage(dep)) {
//       const newName = getNewPackageName(dep);
//       const newVersion =
//         newName === dep ? version : `npm:${newName}@${version}`;
//       console.log(
//         pico.yellow(`${pkg.name} -> ${depType} -> ${dep}@${newVersion}`)
//       );
//       deps[dep] = newVersion;
//     }
//   });
// }

async function buildPackages() {
  step('\nBuilding all packages...');
  if (!skipBuild) {
    await run('pnpm', ['run', 'build']);
  } else {
    console.log(`(skipped)`);
  }
}

/**
 * @param {string} version
 */
async function publishPackages(version) {
  // publish packages
  step('\nPublishing packages...');

  const additionalPublishFlags = [];
  if (isDryRun) {
    additionalPublishFlags.push('--dry-run');
  }
  if (isDryRun || skipGit || process.env.CI) {
    additionalPublishFlags.push('--no-git-checks');
  }
  // add provenance metadata when releasing from CI
  // canary release commits are not pushed therefore we don't need to add provenance
  // also skip provenance if not publishing to actual npm
  // if (process.env.CI && !args.registry) {
  //   additionalPublishFlags.push('--provenance');
  // }

  for (const pkg of packages) {
    await publishPackage(pkg, version, additionalPublishFlags);
  }
}

/**
 * @param {string} pkgName
 * @param {string} version
 * @param {ReadonlyArray<string>} additionalFlags
 */
async function publishPackage(pkgName, version, additionalFlags) {
  if (skippedPackages.includes(pkgName)) {
    return;
  }

  let releaseTag = null;
  if (args.tag) {
    releaseTag = args.tag;
  } else if (version.includes('alpha')) {
    releaseTag = 'alpha';
  } else if (version.includes('beta')) {
    releaseTag = 'beta';
  } else if (version.includes('rc')) {
    releaseTag = 'rc';
  } else if (version.includes('-')) {
    releaseTag = 'beta';
  }

  step(`Publishing ${pkgName}...`);
  try {
    // Don't change the package manager here as we rely on pnpm to handle
    // workspace:* deps
    await run(
      'pnpm',
      [
        'publish',
        ...(releaseTag ? ['--tag', releaseTag] : []),
        '--access',
        'public',
        ...(args.registry ? ['--registry', args.registry] : []),
        ...additionalFlags,
      ],
      {
        cwd: getPkgRoot(pkgName),
        stdio: 'pipe',
      }
    );
    console.log(pico.green(`Successfully published ${pkgName}@${version}`));
  } catch (/** @type {any} */ e) {
    if (
      e.stderr?.match(/previously published/) ||
      e.stderr?.match(/already exists/)
    ) {
      console.log(pico.red(`Skipping already published: ${pkgName}`));
    } else {
      throw e;
    }
  }
}

async function publishOnly() {
  const targetVersion = positionals[0];
  if (targetVersion) {
    updateVersions(targetVersion);
  }
  await buildPackages();
  await publishPackages(currentVersion);
}

const fnToRun = args.publishOnly ? publishOnly : main;

fnToRun().catch((err) => {
  if (versionUpdated) {
    // revert to current version on failed releases
    updateVersions(currentVersion);
  }
  console.error(err);
  process.exit(1);
});
