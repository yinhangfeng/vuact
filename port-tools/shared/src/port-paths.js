import { basename, isAbsolute, relative, resolve, sep } from 'node:path';

function toPosix(filePath) {
  return filePath.split(sep).join('/');
}

/**
 * 把端口目录内的绝对路径转成相对端口根目录的 POSIX 路径。
 * meta 会被提交进仓库，跨 checkout / worktree / 不同机器都要可移植，
 * 因此不允许写入本机绝对路径。
 */
export function toPortRelativePath(portRoot, filePath) {
  const relativePath = relative(resolve(portRoot), resolve(filePath));
  if (
    !relativePath ||
    isAbsolute(relativePath) ||
    relativePath === '..' ||
    relativePath.startsWith(`..${sep}`)
  ) {
    throw new Error(
      `端口产物路径必须位于端口目录内：${filePath}（端口目录：${resolve(portRoot)}）`
    );
  }
  return toPosix(relativePath);
}

/**
 * 解析 meta 里记录的 filePath。
 * - 相对路径：相对端口根目录解析（当前格式）。
 * - 绝对路径：历史 meta 写入的是生成机上的本机绝对路径，按 `ports/<端口名>/`
 *   之后的部分重挂到当前 checkout，避免校验到别的 checkout 的文件。
 */
export function resolveRecordedPath(portRoot, recordedPath) {
  if (!recordedPath) {
    return undefined;
  }
  const root = resolve(portRoot);
  if (!isAbsolute(recordedPath)) {
    return resolve(root, recordedPath);
  }
  const normalizedPath = toPosix(resolve(recordedPath));
  const marker = `/ports/${basename(root)}/`;
  const markerIndex = normalizedPath.lastIndexOf(marker);
  if (markerIndex === -1) {
    return resolve(recordedPath);
  }
  return resolve(root, normalizedPath.slice(markerIndex + marker.length));
}
