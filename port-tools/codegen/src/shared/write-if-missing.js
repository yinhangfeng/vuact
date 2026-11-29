import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

/**
 * 仅当目标文件不存在时写入内容，用于保护人工区文件不被 codegen 覆盖。
 *
 * @param {string} filePath 目标文件绝对路径
 * @param {string} content  文件内容
 * @returns {Promise<boolean>} 实际写入返回 true，跳过返回 false
 */
export async function writeIfMissing(filePath, content) {
  if (existsSync(filePath)) {
    return false;
  }
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, content);
  return true;
}
