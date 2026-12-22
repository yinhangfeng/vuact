import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import {
  isArrowFunction,
  isCallExpression,
  isExportAssignment,
  isFunctionExpression,
  isIdentifier,
  isImportDeclaration,
  isNumericLiteral,
  isObjectLiteralExpression,
  isPropertyAssignment,
  isStringLiteral,
  isVariableStatement,
  SyntaxKind,
  type Expression,
  type PropertyName,
  type SourceFile,
} from '@typescript/native/ast';
import { API, ScriptKind } from '@typescript/native/sync';
import type { Plugin } from 'vite';

export interface PortableDtsOptions {
  root: string;
  srcDir?: string;
  distDir?: string;
}

interface ParsedWrapper {
  componentName: string;
  reactExpression: string;
  reactImport: string;
  isDefaultExport: boolean;
  optionsType?: string;
}

function formatKey(name: PropertyName, sourceFile: SourceFile) {
  if (isIdentifier(name)) {
    return name.text;
  }
  if (isStringLiteral(name) || isNumericLiteral(name)) {
    return JSON.stringify(name.text);
  }
  return JSON.stringify(name.getText(sourceFile));
}

function isFunctionLikeExpression(node: Expression) {
  return (
    isArrowFunction(node) || isFunctionExpression(node) || isIdentifier(node)
  );
}

function expressionToTypeSource(
  expression: Expression,
  sourceFile: SourceFile,
  level = 0
): string {
  const indent = '  '.repeat(level);
  const nextIndent = '  '.repeat(level + 1);

  if (isStringLiteral(expression)) {
    return JSON.stringify(expression.text);
  }
  if (expression.kind === SyntaxKind.TrueKeyword) {
    return 'true';
  }
  if (expression.kind === SyntaxKind.FalseKeyword) {
    return 'false';
  }
  if (isFunctionLikeExpression(expression)) {
    return '(...args: any[]) => any';
  }
  if (isObjectLiteralExpression(expression)) {
    const members = expression.properties.map((property) => {
      if (!isPropertyAssignment(property)) {
        throw new Error(
          'portable d.ts 仅支持静态对象属性形式的 inline options'
        );
      }
      return `${nextIndent}readonly ${formatKey(
        property.name,
        sourceFile
      )}: ${expressionToTypeSource(
        property.initializer,
        sourceFile,
        level + 1
      )};`;
    });

    return `{\n${members.join('\n')}\n${indent}}`;
  }

  return 'any';
}

function findReactImport(sourceFile: SourceFile) {
  for (const statement of sourceFile.statements) {
    if (!isImportDeclaration(statement)) {
      continue;
    }
    if (statement.moduleSpecifier.getText(sourceFile) === "'vuact'") {
      continue;
    }
    return statement.getText(sourceFile);
  }
  return undefined;
}

function findWrapper(sourceFile: SourceFile) {
  const defaultExportName = sourceFile.statements.find((statement) => {
    return (
      isExportAssignment(statement) &&
      isIdentifier(statement.expression) &&
      !statement.isExportEquals
    );
  });
  const defaultIdentifier =
    defaultExportName && isExportAssignment(defaultExportName)
      ? defaultExportName.expression.getText(sourceFile)
      : undefined;

  for (const statement of sourceFile.statements) {
    if (!isVariableStatement(statement)) {
      continue;
    }
    const hasExport = statement
      .getModifiers()
      ?.some((modifier) => modifier.kind === SyntaxKind.ExportKeyword);
    const declaration = statement.declarationList.declarations[0];
    if (!declaration || !isIdentifier(declaration.name)) {
      continue;
    }
    const isDefaultExport = declaration.name.text === defaultIdentifier;
    if (!hasExport && !isDefaultExport) {
      continue;
    }
    const initializer = declaration.initializer;
    if (!initializer || !isCallExpression(initializer)) {
      continue;
    }
    if (initializer.expression.getText(sourceFile) !== 'r2v') {
      continue;
    }

    return {
      componentName: declaration.name.text,
      callExpression: initializer,
      isDefaultExport,
    };
  }
  return undefined;
}

export function emitComponentDeclaration(
  source: string,
  fileName = 'wrapper.ts',
  api?: API
) {
  const ownsApi = !api;
  const tsApi = api ?? new API();
  let sourceFile: SourceFile;
  try {
    const retained = tsApi.createSourceFile(fileName, source, {
      scriptKind: ScriptKind.TS,
    });
    try {
      sourceFile = retained.sourceFile;
      return emitFromSourceFile(sourceFile, fileName);
    } finally {
      retained.dispose();
    }
  } finally {
    if (ownsApi) {
      tsApi.close();
    }
  }
}

function emitFromSourceFile(sourceFile: SourceFile, fileName: string) {
  const reactImport = findReactImport(sourceFile);
  const wrapper = findWrapper(sourceFile);
  if (!reactImport || !wrapper) {
    throw new Error(
      `${fileName} 不是 codegen 支持的静态 wrapper 形态，无法生成 portable d.ts`
    );
  }

  const [reactComponent, options] = wrapper.callExpression.arguments;
  if (!reactComponent) {
    throw new Error(`${fileName} 缺少 r2v React 组件参数`);
  }
  if (options && !isObjectLiteralExpression(options)) {
    throw new Error(
      `${fileName} 使用了动态 options；portable d.ts 需要 codegen 生成的 inline options`
    );
  }

  const parsed: ParsedWrapper = {
    componentName: wrapper.componentName,
    reactExpression: reactComponent.getText(sourceFile),
    reactImport,
    isDefaultExport: wrapper.isDefaultExport,
    optionsType: options
      ? expressionToTypeSource(options, sourceFile, 0)
      : undefined,
  };

  if (!parsed.optionsType) {
    const declaration = `declare const ${parsed.componentName}: ToVuactDefineComponent<typeof ${parsed.reactExpression}>;`;
    return [
      "import { ToVuactDefineComponent } from 'vuact';",
      parsed.reactImport,
      '',
      parsed.isDefaultExport
        ? `${declaration}\nexport default ${parsed.componentName};`
        : `export ${declaration}`,
      '',
    ].join('\n');
  }

  const optionsName = `${parsed.componentName[0].toLowerCase()}${parsed.componentName.slice(
    1
  )}Options`;
  const declaration = `declare const ${parsed.componentName}: ToVuactDefineComponentWithOptions<typeof ${parsed.reactExpression}, typeof ${optionsName}>;`;
  return [
    "import { ToVuactDefineComponentWithOptions } from 'vuact';",
    parsed.reactImport,
    '',
    `declare const ${optionsName}: ${parsed.optionsType};`,
    parsed.isDefaultExport
      ? `${declaration}\nexport default ${parsed.componentName};`
      : `export ${declaration}`,
    'export {};',
    '',
  ].join('\n');
}

function assertNoAnyWrapper(declaration: string, filePath: string) {
  if (
    /DefineComponent<\s*any\b/.test(declaration) ||
    declaration.includes('DefineComponent<any, any>')
  ) {
    throw new Error(`${filePath} 生成了 DefineComponent<any> wrapper 回退`);
  }
}

function copyIfExists(root: string, sourcePath: string, targetPath: string) {
  const source = join(root, sourcePath);
  if (!existsSync(source)) {
    return;
  }
  const target = join(root, targetPath);
  mkdirSync(join(target, '..'), { recursive: true });
  writeFileSync(target, readFileSync(source, 'utf8'));
}

export function generatePortableDts(options: PortableDtsOptions) {
  const srcDir = options.srcDir ?? 'src';
  const distDir = options.distDir ?? 'dist';
  const srcComponents = join(options.root, srcDir, 'components');
  const distComponents = join(options.root, distDir, 'components');

  if (!existsSync(srcComponents)) {
    return;
  }

  mkdirSync(distComponents, { recursive: true });

  const api = new API();
  try {
    for (const file of readdirSync(srcComponents)) {
      if (!file.endsWith('.ts') || file.endsWith('.d.ts')) {
        continue;
      }

      const sourcePath = join(srcComponents, file);
      const targetPath = join(distComponents, file.replace(/\.ts$/, '.d.ts'));
      const declaration = emitComponentDeclaration(
        readFileSync(sourcePath, 'utf8'),
        file,
        api
      );
      assertNoAnyWrapper(declaration, targetPath);
      writeFileSync(targetPath, declaration);

      if (!existsSync(targetPath)) {
        throw new Error(`${targetPath} 未生成对应组件声明`);
      }
    }
  } finally {
    api.close();
  }

  copyIfExists(options.root, `${srcDir}/index.ts`, `${distDir}/index.d.ts`);
  copyIfExists(
    options.root,
    `${srcDir}/imperative.ts`,
    `${distDir}/imperative.d.ts`
  );
  copyIfExists(
    options.root,
    `${srcDir}/reexports/index.ts`,
    `${distDir}/reexports/index.d.ts`
  );
}

export function createPortableDtsPlugin(options: PortableDtsOptions): Plugin {
  return {
    name: 'vuact-portable-wrapper-dts',
    closeBundle() {
      generatePortableDts(options);
    },
  };
}
