export type HostChild = HostElement | HostText | HostComment;
export type HostParent = HostRoot | HostElement;
export type HostNode = HostParent | HostChild;

export interface HostRoot {
  kind: 'root';
  parent: null;
  children: HostChild[];
}

export interface HostElement {
  kind: 'element';
  type: string;
  props: Record<string, unknown>;
  parent: HostParent | null;
  children: HostChild[];
}

export interface HostText {
  kind: 'text';
  text: string;
  parent: HostParent | null;
}

export interface HostComment {
  kind: 'comment';
  text: string;
  parent: HostParent | null;
}

export type HostSnapshot =
  | HostRootSnapshot
  | HostElementSnapshot
  | HostTextSnapshot
  | HostCommentSnapshot;

export interface HostRootSnapshot {
  kind: 'root';
  children: HostSnapshot[];
}

export interface HostElementSnapshot {
  kind: 'element';
  type: string;
  props: Record<string, unknown>;
  children: HostSnapshot[];
}

export interface HostTextSnapshot {
  kind: 'text';
  text: string;
}

export interface HostCommentSnapshot {
  kind: 'comment';
  text: string;
}

export interface HostCounters {
  createElement: number;
  createText: number;
  createComment: number;
  insert: number;
  move: number;
  remove: number;
  patchProp: number;
  setText: number;
  setElementText: number;
}

export interface HostOperations {
  root: HostRoot;
  createElement(type: string): HostElement;
  createText(text: string): HostText;
  createComment(text: string): HostComment;
  insert(child: HostChild, parent: HostParent, anchor?: HostChild | null): void;
  remove(child: HostChild): void;
  patchProp(
    element: HostElement,
    key: string,
    previousValue: unknown,
    nextValue: unknown
  ): void;
  setText(node: HostText | HostComment, text: string): void;
  setElementText(element: HostElement, text: string): void;
  resetCounters(): void;
  snapshotCounters(): HostCounters;
}

export function createHostRoot(): HostRoot {
  return {
    kind: 'root',
    parent: null,
    children: [],
  };
}

export function createHostOperations(root: HostRoot): HostOperations {
  const counters = createEmptyCounters();

  function increment(name: keyof HostCounters) {
    counters[name] += 1;
  }

  const operations: HostOperations = {
    root,
    createElement(type) {
      increment('createElement');
      return {
        kind: 'element',
        type,
        props: {},
        parent: null,
        children: [],
      };
    },
    createText(text) {
      increment('createText');
      return {
        kind: 'text',
        text,
        parent: null,
      };
    },
    createComment(text) {
      increment('createComment');
      return {
        kind: 'comment',
        text,
        parent: null,
      };
    },
    insert(child, parent, anchor = null) {
      const oldParent = child.parent;
      if (oldParent) {
        detachChild(oldParent, child);
        if (oldParent === parent) {
          increment('move');
        }
      }

      child.parent = parent;
      const anchorIndex = anchor ? parent.children.indexOf(anchor) : -1;
      if (anchorIndex >= 0) {
        parent.children.splice(anchorIndex, 0, child);
      } else {
        parent.children.push(child);
      }
      increment('insert');
    },
    remove(child) {
      if (!child.parent) {
        return;
      }
      detachChild(child.parent, child);
      child.parent = null;
      increment('remove');
    },
    patchProp(element, key, _previousValue, nextValue) {
      if (
        nextValue === undefined ||
        nextValue === null ||
        nextValue === false
      ) {
        delete element.props[key];
      } else {
        element.props[key] = nextValue;
      }
      increment('patchProp');
    },
    setText(node, text) {
      node.text = text;
      increment('setText');
    },
    setElementText(element, text) {
      for (const child of element.children) {
        child.parent = null;
      }
      element.children = [];
      if (text !== '') {
        operations.insert(operations.createText(text), element, null);
      }
      increment('setElementText');
    },
    resetCounters() {
      Object.assign(counters, createEmptyCounters());
    },
    snapshotCounters() {
      return { ...counters };
    },
  };

  return operations;
}

export function snapshotHostTree(root: HostRoot | HostChild): HostSnapshot {
  if (root.kind === 'root') {
    return {
      kind: 'root',
      children: root.children.map(snapshotHostTree),
    };
  }

  if (root.kind === 'element') {
    return {
      kind: 'element',
      type: root.type,
      props: sanitizeProps(root.props),
      children: root.children.map(snapshotHostTree),
    };
  }

  return {
    kind: root.kind,
    text: root.text,
  };
}

export function findElementsByType(
  snapshot: HostSnapshot,
  type: string
): HostElementSnapshot[] {
  const results: HostElementSnapshot[] = [];
  visitSnapshot(snapshot, (node) => {
    if (node.kind === 'element' && node.type === type) {
      results.push(node);
    }
  });
  return results;
}

export function collectText(snapshot: HostSnapshot): string {
  let text = '';
  visitSnapshot(snapshot, (node) => {
    if (node.kind === 'text') {
      text += node.text;
    }
  });
  return text;
}

export function mergeCounters(
  target: HostCounters,
  source: Partial<HostCounters>
) {
  for (const key of Object.keys(target) as (keyof HostCounters)[]) {
    target[key] += source[key] ?? 0;
  }
  return target;
}

export function createEmptyCounters(): HostCounters {
  return {
    createElement: 0,
    createText: 0,
    createComment: 0,
    insert: 0,
    move: 0,
    remove: 0,
    patchProp: 0,
    setText: 0,
    setElementText: 0,
  };
}

function detachChild(parent: HostParent, child: HostChild) {
  const index = parent.children.indexOf(child);
  if (index >= 0) {
    parent.children.splice(index, 1);
  }
}

function sanitizeProps(props: Record<string, unknown>) {
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    sanitized[key] = sanitizeValue(value);
  }
  return sanitized;
}

function sanitizeValue(value: unknown): unknown {
  if (typeof value === 'function') {
    return '[function]';
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value && typeof value === 'object') {
    const sanitized: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value)) {
      sanitized[key] = sanitizeValue(child);
    }
    return sanitized;
  }
  return value;
}

function visitSnapshot(
  snapshot: HostSnapshot,
  callback: (snapshot: HostSnapshot) => void
) {
  callback(snapshot);
  if (snapshot.kind === 'root' || snapshot.kind === 'element') {
    for (const child of snapshot.children) {
      visitSnapshot(child, callback);
    }
  }
}
