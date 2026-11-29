import { readFileSync, readdirSync } from 'fs';
import { extname, join, relative } from 'path';
import ts from 'typescript';

const TEST_EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx']);
const TEST_NAMES = new Set(['it', 'test', 'fit', 'xit']);
const SUITE_NAMES = new Set(['describe', 'fdescribe', 'xdescribe']);

function scriptKind(fileName) {
  switch (extname(fileName)) {
    case '.js':
      return ts.ScriptKind.JS;
    case '.jsx':
      return ts.ScriptKind.JSX;
    case '.tsx':
      return ts.ScriptKind.TSX;
    default:
      return ts.ScriptKind.TS;
  }
}

function staticTitle(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return { title: node.text, dynamic: false };
  }
  return { title: '<dynamic>', dynamic: true };
}

function directRegistration(callee) {
  if (ts.isIdentifier(callee)) {
    const name = callee.text;
    if (TEST_NAMES.has(name) || SUITE_NAMES.has(name)) {
      return {
        kind: SUITE_NAMES.has(name) ? 'suite' : 'case',
        registration: name.startsWith('x') ? 'skip' : 'run',
        dynamicGroup: false,
      };
    }
    return null;
  }

  if (!ts.isPropertyAccessExpression(callee)) return null;
  const root = callee.expression;
  if (!ts.isIdentifier(root)) return null;
  if (!TEST_NAMES.has(root.text) && !SUITE_NAMES.has(root.text)) return null;

  const modifier = callee.name.text;
  const registration =
    modifier === 'skip'
      ? 'skip'
      : modifier === 'todo'
        ? 'todo'
        : modifier === 'skipIf'
          ? 'skip-if'
          : 'run';
  return {
    kind: SUITE_NAMES.has(root.text) ? 'suite' : 'case',
    registration,
    dynamicGroup: modifier === 'each',
    conditional: modifier === 'skipIf',
  };
}

function registrationForCall(call) {
  const direct = directRegistration(call.expression);
  if (direct) {
    if (direct.conditional && call.arguments.length >= 2) {
      return {
        ...direct,
        registration: 'invalid-registration',
        titleIndex: 1,
        callbackIndex: 2,
      };
    }
    return { ...direct, titleIndex: 0, callbackIndex: 1 };
  }

  if (!ts.isCallExpression(call.expression)) return null;
  const factory = directRegistration(call.expression.expression);
  if (!factory) return null;
  if (!factory.conditional && !factory.dynamicGroup) return null;
  return {
    ...factory,
    titleIndex: 0,
    callbackIndex: 1,
    dynamicGroup: factory.dynamicGroup,
  };
}

function callbackBody(node) {
  if (
    node &&
    (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) &&
    ts.isBlock(node.body)
  ) {
    return node.body;
  }
  return null;
}

export function inventorySource(source, fileName = 'fixture.ts') {
  const sourceFile = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    scriptKind(fileName)
  );
  const cases = [];
  const invalidRegistrations = [];
  const dynamicCases = [];

  function visit(
    node,
    suitePath = [],
    inheritedDynamic = false,
    inheritedRegistration = 'run'
  ) {
    if (ts.isCallExpression(node)) {
      const registration = registrationForCall(node);
      if (registration) {
        const titleNode = node.arguments[registration.titleIndex];
        const titleInfo = titleNode
          ? staticTitle(titleNode)
          : { title: '<dynamic>', dynamic: true };
        const dynamic =
          inheritedDynamic || registration.dynamicGroup || titleInfo.dynamic;
        const line =
          sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile))
            .line + 1;
        const fullName = [...suitePath, titleInfo.title].join(' > ');

        const effectiveRegistration =
          inheritedRegistration === 'invalid-registration' ||
          registration.registration === 'invalid-registration'
            ? 'invalid-registration'
            : inheritedRegistration !== 'run'
              ? inheritedRegistration
              : registration.registration;

        if (registration.kind === 'case') {
          const entry = {
            fullName,
            title: titleInfo.title,
            line,
            registration: effectiveRegistration,
            ownRegistration: registration.registration,
            dynamic,
          };
          cases.push(entry);
          if (dynamic) dynamicCases.push(entry);
          if (effectiveRegistration === 'invalid-registration') {
            invalidRegistrations.push(entry);
          }
          return;
        }

        if (registration.registration === 'invalid-registration') {
          invalidRegistrations.push({
            fullName,
            title: titleInfo.title,
            line,
            registration: effectiveRegistration,
            dynamic,
          });
        }
        const body = callbackBody(node.arguments[registration.callbackIndex]);
        if (body) {
          for (const statement of body.statements) {
            visit(
              statement,
              [...suitePath, titleInfo.title],
              dynamic,
              effectiveRegistration
            );
          }
        }
        return;
      }
    }

    ts.forEachChild(node, (child) =>
      visit(child, suitePath, inheritedDynamic, inheritedRegistration)
    );
  }

  visit(sourceFile);
  return {
    file: fileName.replaceAll('\\', '/'),
    cases,
    invalidRegistrations,
    dynamicCases,
    hasCases: cases.length > 0,
  };
}

export function inventoryTestFile(filePath) {
  return inventorySource(readFileSync(filePath, 'utf8'), filePath);
}

export function inventoryDirectory(root) {
  function walk(directory) {
    return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) return walk(path);
      if (!TEST_EXTENSIONS.has(extname(path)) || path.endsWith('.d.ts')) {
        return [];
      }
      const inventory = inventoryTestFile(path);
      inventory.file = relative(root, path).replaceAll('\\', '/');
      return [inventory];
    });
  }

  return walk(root).sort((left, right) => left.file.localeCompare(right.file));
}
