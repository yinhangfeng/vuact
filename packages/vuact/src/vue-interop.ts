import { isVNode } from 'vue';
import { isValidElement } from './element';
import { elementToVNode } from './element-to-vnode';
import {
  REACT_FORWARD_REF_TYPE,
  REACT_LAZY_TYPE,
  REACT_MEMO_TYPE,
} from './symbols';
import { isReactClassComponent } from './utils/react';
import { vNodeToElement } from './vnode-to-element';
import { vueToReact } from './vue-to-react';

export type VueInteropPathSegment = string | number | '*';

export interface VueInteropCallbackRule {
  args?: Readonly<Record<string | number, 'react-node'>>;
  returns?: 'vue-node';
  returnNested?: readonly VueInteropNestedRule[];
}

export type VueInteropNestedRule =
  | { path: readonly VueInteropPathSegment[]; value: 'vue-node' }
  | { path: readonly VueInteropPathSegment[]; callback: VueInteropCallbackRule }
  | { path: readonly VueInteropPathSegment[]; component: 'vue-component' }
  | { path: readonly VueInteropPathSegment[]; recurse: true };

export interface VueInteropPropRule {
  value?: 'vue-node';
  callback?: VueInteropCallbackRule;
  nested?: readonly VueInteropNestedRule[];
}

export interface VueInteropSlotRule {
  target?: string | readonly VueInteropPathSegment[];
  scope?: readonly string[];
  callback: VueInteropCallbackRule;
}

export interface VueInteropConfig {
  props?: Readonly<Record<string, VueInteropPropRule>>;
  slots?: Readonly<Record<string, VueInteropSlotRule>>;
}

type AnyCallback = (...args: any[]) => any;

const callbackWrapperCache = new WeakMap<Function, WeakMap<object, Function>>();
const declaredSlotBridgeCache = new WeakMap<
  AnyCallback,
  WeakMap<object, AnyCallback>
>();
const originReactNodeSymbol = Symbol('vuact.originReactNode');

function hasReactLikeTypeof(value: unknown): boolean {
  return (
    (typeof value === 'function' || isObjectLike(value)) &&
    ((value as any).$$typeof === REACT_MEMO_TYPE ||
      (value as any).$$typeof === REACT_FORWARD_REF_TYPE ||
      (value as any).$$typeof === REACT_LAZY_TYPE)
  );
}

function isVueComponentCandidate(value: unknown): boolean {
  if (typeof value === 'function') return !hasReactLikeTypeof(value);
  if (!isObjectLike(value) || Array.isArray(value)) return false;
  if (hasReactLikeTypeof(value)) return false;

  return (
    hasOwnStringProperty(value, 'setup') ||
    hasOwnStringProperty(value, 'render') ||
    hasOwnStringProperty(value, 'template') ||
    hasOwnStringProperty(value, '__vccOpts')
  );
}

export function toReactComponent(value: unknown): unknown {
  const originReactComponent = (value as any)?._$origin_react_component;
  if (originReactComponent !== undefined) return originReactComponent;
  if (isReactClassComponent(value)) return value;
  if (hasReactLikeTypeof(value)) return value;
  if (isVueComponentCandidate(value)) return vueToReact(value as any);
  if (value == null) return value;

  if (__DEV__) {
    console.warn(
      '[vuact] component path expected a Vue component but received:',
      value
    );
  }

  return value;
}

export function toReactNode(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(toReactNode);
  if (isVNode(value)) {
    const originReactNode = (value as any)[originReactNodeSymbol];
    if (originReactNode !== undefined) return originReactNode;

    const reactNode = vNodeToElement(value);
    if (
      isValidElement(reactNode as any) &&
      reactNode.props.children === undefined &&
      typeof value.type === 'string' &&
      value.children != null &&
      (typeof value.children !== 'object' || Array.isArray(value.children))
    ) {
      reactNode.props.children = toReactNode(value.children);
    }
    return reactNode;
  }
  if (isValidElement(value as any)) return value;
  return value;
}

export function toVueNode(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(toVueNode);
  if (isVNode(value)) return value;
  if (isValidElement(value as any)) {
    const vueNode = elementToVNode(value as any);
    if (typeof vueNode === 'object' && vueNode) {
      (vueNode as any)[originReactNodeSymbol] = value;
    }
    return vueNode;
  }
  return value;
}

function isObjectLike(value: unknown): value is Record<PropertyKey, unknown> {
  return value !== null && typeof value === 'object';
}

function isPlainObject(value: unknown): value is Record<PropertyKey, unknown> {
  if (!isObjectLike(value) || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function hasOwnStringProperty(
  value: Record<PropertyKey, unknown>,
  key: string
): boolean {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function cloneContainer<T>(value: T): T {
  if (Array.isArray(value)) return value.slice() as T;
  return { ...(value as Record<PropertyKey, unknown>) } as T;
}

function normalizeInteropPath(
  path: string | readonly VueInteropPathSegment[]
): readonly VueInteropPathSegment[] {
  return typeof path === 'string' ? [path] : path;
}

function getDefaultSlotTarget(
  slotName: string
): readonly VueInteropPathSegment[] {
  return slotName === 'default' ? ['children'] : [slotName];
}

function hasPath(
  value: unknown,
  path: readonly VueInteropPathSegment[]
): boolean {
  if (path.length === 0) return true;

  let current: unknown = value;
  for (const segment of path) {
    if (Array.isArray(current)) {
      if (
        typeof segment !== 'number' ||
        segment < 0 ||
        segment >= current.length
      ) {
        return false;
      }
      current = current[segment];
      continue;
    }

    if (
      !isObjectLike(current) ||
      typeof segment !== 'string' ||
      !hasOwnStringProperty(current, segment)
    ) {
      return false;
    }

    current = current[segment];
  }

  return true;
}

function createContainerForSegment(
  segment: VueInteropPathSegment | undefined
): Record<PropertyKey, unknown> | unknown[] {
  return typeof segment === 'number' ? [] : {};
}

function setPathValue<T>(
  rootValue: T,
  path: readonly VueInteropPathSegment[],
  nextValue: unknown
): T {
  if (!isObjectLike(rootValue) && !Array.isArray(rootValue)) {
    return rootValue;
  }
  if (path.length === 0) {
    return nextValue as T;
  }

  const clonedRoot = cloneContainer(rootValue);
  let sourceCursor: unknown = rootValue;
  let targetCursor: unknown = clonedRoot;

  for (let index = 0; index < path.length; index++) {
    const segment = path[index]!;
    const isLast = index === path.length - 1;

    if (Array.isArray(targetCursor)) {
      if (typeof segment !== 'number' || segment < 0) {
        return rootValue;
      }
      if (isLast) {
        targetCursor[segment] = nextValue;
        return clonedRoot;
      }

      const nextSource = Array.isArray(sourceCursor)
        ? sourceCursor[segment]
        : undefined;
      const nextTarget =
        isObjectLike(nextSource) || Array.isArray(nextSource)
          ? cloneContainer(nextSource)
          : createContainerForSegment(path[index + 1]);
      targetCursor[segment] = nextTarget;
      sourceCursor = nextSource;
      targetCursor = nextTarget;
      continue;
    }

    if (!isObjectLike(targetCursor) || typeof segment !== 'string') {
      return rootValue;
    }

    if (isLast) {
      targetCursor[segment] = nextValue;
      return clonedRoot;
    }

    const nextSource =
      isObjectLike(sourceCursor) && hasOwnStringProperty(sourceCursor, segment)
        ? sourceCursor[segment]
        : undefined;
    const nextTarget =
      isObjectLike(nextSource) || Array.isArray(nextSource)
        ? cloneContainer(nextSource)
        : createContainerForSegment(path[index + 1]);
    targetCursor[segment] = nextTarget;
    sourceCursor = nextSource;
    targetCursor = nextTarget;
  }

  return clonedRoot;
}

function applyReactNodeConversion(
  rootValue: unknown,
  path: readonly string[]
): unknown {
  if (path.length === 0) return toVueNode(rootValue);
  if (!isObjectLike(rootValue)) return rootValue;

  const clonedRoot = cloneContainer(rootValue);
  let sourceCursor: unknown = rootValue;
  let targetCursor: unknown = clonedRoot;

  for (let index = 0; index < path.length; index++) {
    const key = path[index]!;
    if (!isObjectLike(sourceCursor) && !Array.isArray(sourceCursor)) {
      return rootValue;
    }

    const sourceRecord = sourceCursor as Record<string, unknown>;
    if (!hasOwnStringProperty(sourceRecord, key)) return rootValue;

    if (index === path.length - 1) {
      const targetRecord = targetCursor as Record<string, unknown>;
      targetRecord[key] = toVueNode(sourceRecord[key]);
      return clonedRoot;
    }

    const nextSource = sourceRecord[key];
    if (!isObjectLike(nextSource) && !Array.isArray(nextSource)) {
      return rootValue;
    }

    const targetRecord = targetCursor as Record<string, unknown>;
    const nextTarget = cloneContainer(nextSource);
    targetRecord[key] = nextTarget;
    sourceCursor = nextSource;
    targetCursor = nextTarget;
  }

  return clonedRoot;
}

function getWrapperCacheForCallback(
  callback: Function
): WeakMap<object, Function> {
  let ruleCache = callbackWrapperCache.get(callback);
  if (!ruleCache) {
    ruleCache = new WeakMap<object, Function>();
    callbackWrapperCache.set(callback, ruleCache);
  }
  return ruleCache;
}

function getBridgeCacheForSlot(
  slot: AnyCallback
): WeakMap<object, AnyCallback> {
  let ruleCache = declaredSlotBridgeCache.get(slot);
  if (!ruleCache) {
    ruleCache = new WeakMap<object, AnyCallback>();
    declaredSlotBridgeCache.set(slot, ruleCache);
  }
  return ruleCache;
}

function getDeclaredSlotBridge(
  slot: AnyCallback,
  slotRule: VueInteropSlotRule
): AnyCallback {
  const cached = getBridgeCacheForSlot(slot).get(slotRule as object);
  if (cached) {
    return cached;
  }

  const bridge = (...args: any[]) => {
    if (!slotRule.scope?.length) {
      return slot();
    }

    const scopeObject: Record<string, any> = {};
    for (let index = 0; index < slotRule.scope.length; index++) {
      scopeObject[slotRule.scope[index]!] = args[index];
    }
    return slot(scopeObject);
  };

  getBridgeCacheForSlot(slot).set(slotRule as object, bridge);
  return bridge;
}

function transformDirectChildren(
  value: unknown,
  transform: (child: unknown) => unknown
): unknown {
  if (Array.isArray(value)) {
    let nextArray: unknown[] | undefined;

    for (let index = 0; index < value.length; index++) {
      const current = value[index];
      const transformed = transform(current);
      if (!Object.is(transformed, current)) {
        nextArray ??= value.slice();
        nextArray[index] = transformed;
      }
    }

    return nextArray ?? value;
  }

  if (!isPlainObject(value)) return value;

  let nextObject: Record<PropertyKey, unknown> | undefined;
  for (const key of Object.keys(value)) {
    const current = value[key];
    const transformed = transform(current);
    if (!Object.is(transformed, current)) {
      nextObject ??= { ...value };
      nextObject[key] = transformed;
    }
  }

  return nextObject ?? value;
}

function applyNestedRuleValue(
  value: unknown,
  rule: VueInteropNestedRule,
  allRules: readonly VueInteropNestedRule[]
): unknown {
  if ('value' in rule)
    return rule.value === 'vue-node' ? toReactNode(value) : value;
  if ('callback' in rule) {
    return typeof value === 'function'
      ? wrapVueCallback(value as any, rule.callback)
      : value;
  }
  if ('component' in rule) {
    return rule.component === 'vue-component' ? toReactComponent(value) : value;
  }
  if ('recurse' in rule) return transformByPaths(value, allRules);
  return value;
}

function applyNestedRuleAtPath(
  value: unknown,
  path: readonly VueInteropPathSegment[],
  rule: VueInteropNestedRule,
  allRules: readonly VueInteropNestedRule[]
): unknown {
  if (path.length === 0) return applyNestedRuleValue(value, rule, allRules);

  const [segment, ...restPath] = path;
  if (segment === '*') {
    return transformDirectChildren(value, (child) =>
      applyNestedRuleAtPath(child, restPath, rule, allRules)
    );
  }

  if (Array.isArray(value)) {
    if (typeof segment !== 'number' || segment < 0 || segment >= value.length) {
      return value;
    }

    const current = value[segment];
    const transformed = applyNestedRuleAtPath(
      current,
      restPath,
      rule,
      allRules
    );
    if (Object.is(transformed, current)) return value;

    const nextArray = value.slice();
    nextArray[segment] = transformed;
    return nextArray;
  }

  if (
    !isPlainObject(value) ||
    typeof segment !== 'string' ||
    !hasOwnStringProperty(value, segment)
  ) {
    return value;
  }

  const current = value[segment];
  const transformed = applyNestedRuleAtPath(current, restPath, rule, allRules);
  if (Object.is(transformed, current)) return value;

  return {
    ...value,
    [segment]: transformed,
  };
}

export function transformByPaths<T>(
  value: T,
  rules: readonly VueInteropNestedRule[]
): T {
  let nextValue: unknown = value;
  for (const rule of rules) {
    nextValue = applyNestedRuleAtPath(nextValue, rule.path, rule, rules);
  }
  return nextValue as T;
}

function applyInteropPropRule(
  value: unknown,
  rule: VueInteropPropRule
): unknown {
  let nextValue = value;

  if (rule.value === 'vue-node') {
    nextValue = toReactNode(nextValue);
  }
  if (rule.callback && typeof nextValue === 'function') {
    nextValue = wrapVueCallback(nextValue as any, rule.callback);
  }
  if (
    rule.nested?.length &&
    !isVNode(nextValue) &&
    !isValidElement(nextValue as any)
  ) {
    nextValue = transformByPaths(nextValue, rule.nested);
  }

  return nextValue;
}

export function applyVueInteropProps(
  props: Record<string, any>,
  vueInterop?: VueInteropConfig
) {
  if (!vueInterop?.props) {
    return props;
  }

  for (const propName of Object.keys(vueInterop.props)) {
    if (!Object.prototype.hasOwnProperty.call(props, propName)) {
      continue;
    }

    props[propName] = applyInteropPropRule(
      props[propName],
      vueInterop.props[propName]!
    );
  }

  return props;
}

export function applyVueInteropSlots(
  props: Record<string, any>,
  slots: Record<string, any>,
  vueInterop?: VueInteropConfig
) {
  const handledSlots = new Set<string>();
  if (!vueInterop?.slots) {
    return {
      props,
      handledSlots,
    };
  }

  let nextProps = props;

  for (const slotName of Object.keys(vueInterop.slots)) {
    const slot = slots[slotName];
    if (!slot) {
      continue;
    }

    handledSlots.add(slotName);
    const slotRule = vueInterop.slots[slotName]!;
    const targetPath = normalizeInteropPath(
      slotRule.target ?? getDefaultSlotTarget(slotName)
    );
    if (hasPath(nextProps, targetPath)) {
      continue;
    }

    const callback = wrapVueCallback(
      getDeclaredSlotBridge(slot, slotRule),
      slotRule.callback
    );

    nextProps =
      targetPath.length === 1 && typeof targetPath[0] === 'string'
        ? Object.assign(nextProps, { [targetPath[0]]: callback })
        : setPathValue(nextProps, targetPath, callback);
  }

  return {
    props: nextProps,
    handledSlots,
  };
}

export function wrapVueCallback<T extends (...args: any[]) => any>(
  callback: T,
  rule: VueInteropCallbackRule
): T {
  const cached = getWrapperCacheForCallback(callback).get(rule as object);
  if (cached) return cached as T;

  const wrapped = function (this: unknown, ...args: Parameters<T>) {
    let convertedArgs = args as unknown[];
    const argRules = rule.args;
    if (argRules) {
      for (const [rawKey, conversion] of Object.entries(argRules)) {
        if (conversion !== 'react-node') continue;

        const [argIndexToken, ...path] = String(rawKey).split('.');
        const argIndex = Number(argIndexToken);
        if (
          !Number.isInteger(argIndex) ||
          argIndex < 0 ||
          argIndex >= args.length
        ) {
          continue;
        }

        if (convertedArgs === args) {
          convertedArgs = args.slice() as unknown[];
        }

        const currentValue = convertedArgs[argIndex];
        convertedArgs[argIndex] =
          path.length === 0
            ? toVueNode(currentValue)
            : applyReactNodeConversion(currentValue, path);
      }
    }

    let result = callback.apply(this, convertedArgs as Parameters<T>);
    if (
      rule.returnNested?.length &&
      !isVNode(result) &&
      !isValidElement(result as any)
    ) {
      result = transformByPaths(result, rule.returnNested);
    }

    return rule.returns === 'vue-node' ? toReactNode(result) : result;
  } as T;

  getWrapperCacheForCallback(callback).set(rule as object, wrapped);
  return wrapped;
}

export function defineVueInteropComponent<Public>(runtime: unknown): Public {
  return runtime as Public;
}
