import * as Vue from 'vue';
import { REACT_VNODE_PROPS_PROTO } from './constants';
import { reactStyleToVueStyle } from './style';
import {
  CHANGE_EVENT_ELEMENTS,
  INPUT_CHANGE_EVENT_TYPES,
  callWithChangeEventType,
  createEventProxy,
  isOn,
  normalizeEventPropKey,
  onInputForChange,
} from './event';
import getAttributeAlias from './get-attribute-alias';
import { globalConfig } from './config';

/** React commitMount 里会自动聚焦的标签白名单（其他标签拿到 autoFocus 也不聚焦） */
const AUTO_FOCUS_TAGS: Record<string, boolean> = {
  BUTTON: true,
  INPUT: true,
  SELECT: true,
  TEXTAREA: true,
};

/**
 * 扩展 vue rendererOptions，实现部分对齐 react-dom
 */
export function setupRenderer() {
  if (globalConfig.vuactRendererEnabled) {
    return;
  }

  const vue: any = Vue;
  // rspack 构建时不能直接使用 Vue.rendererOptions，好像 rspack 会分析是否真的导出了 rendererOptions
  const rendererOptions: Vue.RendererOptions = vue.rendererOptions;
  if (!rendererOptions) {
    return;
  }

  globalConfig.vuactRendererEnabled = true;
  globalConfig.transformVNodeProps = false;

  const originCreateElement = rendererOptions.createElement;
  rendererOptions.createElement = (tag, namespace, is, props) => {
    const element = originCreateElement(tag, namespace, is, props);
    if (props && Object.getPrototypeOf(props) === REACT_VNODE_PROPS_PROTO) {
      // 扩展 element
      // 标记 element 是 vuact 渲染的
      Object.defineProperty(element, '_$vuact', {
        enumerable: false,
        value: true,
      });

      enhanceElementEvent(element as VuactHTMLElement);
    }
    return element;
  };

  const originPatchProp = rendererOptions.patchProp;
  rendererOptions.patchProp = (
    el,
    key,
    prevValue,
    nextValue,
    namespace,
    parentComponent
  ) => {
    if (el._$vuact) {
      if (__DEV__) {
        (globalThis as any).__VUACT_BENCH_RECORD__?.(
          'renderer.patchProp.calls'
        );
      }
      switch (key) {
        case 'className':
          if (__DEV__) {
            (globalThis as any).__VUACT_BENCH_RECORD__?.(
              'renderer.patchProp.className'
            );
          }
          key = 'class';
          break;
        case 'style':
          if (__DEV__) {
            (globalThis as any).__VUACT_BENCH_RECORD__?.(
              'renderer.patchProp.style'
            );
          }
          // `@vue/runtime-com` 中只有 style 需要 prevValue，且只需要 prevValue 的 keys 所以 prevValue 不需要处理
          nextValue = reactStyleToVueStyle(nextValue);
          break;
        case 'autoFocus':
          // React 把 autoFocus 当特殊 prop：**不落 DOM 属性**，只在挂载时 focus()。
          // 若透传给 patchProp，会写成 autofocus="false"，而 HTML 布尔属性只看
          // 是否存在，结果页面里所有 autoFocus={false} 的输入框都会被浏览器自动
          // 聚焦（MUI 表单里非常常见），进而误触 onFocus 逻辑。
          // 另外 React 只在 commitMount 里对白名单标签聚焦，带 tabIndex 的 div
          // 之类拿到 autoFocus 也不会被聚焦。
          if (
            nextValue &&
            prevValue == null &&
            AUTO_FOCUS_TAGS[(el as Element).tagName]
          ) {
            // 挂载期 patchProp 时元素还没进文档，focus 放到 flush 之后
            Vue.queuePostFlushCb(() => {
              const target = el as HTMLElement;
              if (target.isConnected && typeof target.focus === 'function') {
                target.focus();
              }
            });
          }
          return;
        case 'formAction':
          if (typeof nextValue === 'symbol' || typeof nextValue === 'boolean') {
            nextValue = null;
          } else if (
            nextValue != null &&
            typeof nextValue !== 'function' &&
            typeof nextValue !== 'string' &&
            typeof nextValue !== 'object' &&
            typeof nextValue !== 'bigint'
          ) {
            // 基础类型（number 等）归一化为字符串；object 保留原值以透传
            // Trusted Types（TrustedHTML/TrustedScriptURL 等），与 React 行为一致。
            nextValue = String(nextValue);
          } else if (typeof nextValue === 'bigint') {
            nextValue = String(nextValue);
          }
          Object.defineProperty(el, '_$formAction', {
            enumerable: false,
            value: nextValue,
            configurable: true,
          });
          if (typeof nextValue === 'function') {
            nextValue = undefined;
          }
          break;
        default:
          if (isOn(key)) {
            if (__DEV__) {
              (globalThis as any).__VUACT_BENCH_RECORD__?.(
                'renderer.patchProp.event'
              );
            }
            key = normalizeEventPropKey(key);
            if (REACT_CHANGE_SLOTS[key]) {
              const inputSlot =
                key === 'onChange' ? 'on:input' : 'on:inputCapture';
              // 两个原生事件都挂：input 槽只接文本类 target，change 槽只接其他
              // target（见 wrapChangeSlotHandler）。这样祖先容器、contenteditable、
              // 更新期 type 变化都自然对齐 React，也不需要在 type 变化时搬迁监听。
              originPatchProp(
                el,
                inputSlot,
                undefined,
                wrapChangeSlotHandler(nextValue, true),
                namespace,
                parentComponent
              );
              nextValue = wrapChangeSlotHandler(nextValue, false);
            }
          } else {
            if (__DEV__) {
              (globalThis as any).__VUACT_BENCH_RECORD__?.(
                'renderer.patchProp.alias'
              );
            }
            key = getAttributeAlias(key);
          }
      }
    }
    return originPatchProp(
      el,
      key,
      prevValue,
      nextValue,
      namespace,
      parentComponent
    );
  };
}

export interface VuactHTMLElement extends HTMLElement {
  _$vuact?: boolean;
  _$originAddEventListener?: any;
  _$originRemoveEventListener?: any;
  _$changeEventEnhanced?: boolean;
}

/**
 * 文本类控件的 React `onChange` 由 `input` 事件驱动，而不是原生 `change`。
 *
 * 浏览器除了在「值提交」时发 change，还会在**失焦且值变过**时补发一次 change
 * （React 的 onChange 从来不会因此触发）。如果 onChange 直接挂在 change 上，
 * 聚焦 → 改值 → 选中项 → 失焦 的流程会多触发一次 onChange：MUI Autocomplete
 * 会因此把已经关掉的下拉重新打开，同级多个选择器互相串台。
 *
 * 做法是 `input` 与 `change` 两个原生事件都挂上，派发时按 `event.target` 的类型
 * 二选一：文本类 target 只认 `input`，其他 target（select / checkbox / radio /
 * file ...）只认 `change`。这样：
 * - 文本控件不会因为失焦补发的 change 再触发一次；
 * - 非文本控件保持原生 change 语义；
 * - 祖先容器上的 onChange 依然能收到子控件的冒泡（React 的 onChange 是冒泡的
 *   合成事件），且只收到一次；
 * - 更新期 input.type 变化不需要搬监听，判定发生在派发时。
 *
 * input 槽位用 `on:<原生事件>` 而不是 Vue 的 `onInput`：fork 的 `parseEventName`
 * 对 `name[2] === ':'` 直接取 `slice(3)` 当原生事件名（capture/once/passive 后缀
 * 照旧解析），而 Vue 的 invoker 按 rawName 记账——`onInput` 本身也是真实存在的
 * React prop，共用一个槽位会互相覆盖。
 */
const REACT_CHANGE_SLOTS: Record<string, boolean> = {
  onChange: true,
  onChangeCapture: true,
};

function isTextLikeChangeSource(target: any): boolean {
  if (!target || typeof target.tagName !== 'string') {
    return false;
  }
  if (target.tagName === 'TEXTAREA') {
    return true;
  }
  if (target.tagName !== 'INPUT') {
    return false;
  }
  return !!INPUT_CHANGE_EVENT_TYPES[
    ((target as HTMLInputElement).type || '').toLowerCase()
  ];
}

/**
 * 给 onChange 的 handler 套一层过滤：
 * - `forInput` 为 true 时接 `input` 事件，只处理文本类 target，并把事件的
 *   `type` 归一成 `change`（React 报给 handler 的 type 恒为 change，
 *   `nativeEvent.type` 仍是 input）；
 * - `forInput` 为 false 时接原生 `change`，只处理非文本类 target。
 */
function wrapChangeSlotHandler(handler: any, forInput: boolean): any {
  if (typeof handler !== 'function') {
    return undefined;
  }
  if (forInput) {
    return (event: Event) => {
      if (!isTextLikeChangeSource(event.target)) {
        return;
      }
      return callWithChangeEventType(event, () => handler(event));
    };
  }
  return (event: Event) => {
    if (isTextLikeChangeSource(event.target)) {
      return;
    }
    return handler(event);
  };
}

function addEventListener(
  this: VuactHTMLElement,
  type: string,
  listener: EventListenerOrEventListenerObject,
  options?: boolean | AddEventListenerOptions
) {
  if (typeof listener !== 'function') {
    return this._$originAddEventListener!(type, listener, options);
  }

  const result = this._$originAddEventListener!(
    type,
    createEventProxy(listener),
    options
  );

  if (type === 'change') {
    if (
      !this._$changeEventEnhanced &&
      CHANGE_EVENT_ELEMENTS[this.tagName.toLowerCase()]
    ) {
      this._$changeEventEnhanced = true;
      this._$originAddEventListener!('input', onInputForChange);
    }
  } else if (type === 'input' && this._$changeEventEnhanced) {
    // 将 onInputForChange 调整到最后
    this._$originRemoveEventListener('input', onInputForChange);
    this._$originAddEventListener!('input', onInputForChange);
  }

  return result;
}

function removeEventListener(
  this: VuactHTMLElement,
  type: string,
  listener: EventListenerOrEventListenerObject,
  options?: boolean | EventListenerOptions
) {
  return this._$originRemoveEventListener!(
    type,
    (listener as any)._$proxy || listener,
    options
  );
}

function enhanceElementEvent(element: VuactHTMLElement) {
  element._$originAddEventListener = element.addEventListener;
  element._$originRemoveEventListener = element.removeEventListener;
  element.addEventListener = addEventListener;
  element.removeEventListener = removeEventListener;
}
