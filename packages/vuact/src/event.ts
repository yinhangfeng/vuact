import { EMPTY_FUNC } from './constants';

export interface SyntheticEvent extends Event {
  persist: () => void;
  isPropagationStopped: () => boolean;
  isDefaultPrevented: () => boolean;
  nativeEvent: Event;
}

const syntheticEventCache = new WeakMap<Event, SyntheticEvent>();

export function isOn(key: string) {
  return (
    key.charCodeAt(0) === 111 /* o */ &&
    key.charCodeAt(1) === 110 /* n */ &&
    // uppercase letter
    (key.charCodeAt(2) > 122 || key.charCodeAt(2) < 97)
  );
}

export function isEventProp(key: string, value: any) {
  return isOn(key) && typeof value === 'function';
}

const EVENT_PROP_ALIASES: Record<string, string> = {
  onDoubleClick: 'onDblClick',
  onDoubleClickCapture: 'onDblClickCapture',
  onDoubleClickPassive: 'onDblClickPassive',
  onDoubleClickOnce: 'onDblClickOnce',
};

export function normalizeEventPropKey(key: string) {
  // vue 需要 event 转成小写，比如 onMouseDown => onMousedown
  // TODO 是否需要判断一下事件，或者判断一下是否为 custom element
  key = EVENT_PROP_ALIASES[key] || key;
  if (key === 'onClick') {
    return key;
  }
  let rest = key.slice(3);
  if (key.endsWith('Capture')) {
    rest = `${rest.slice(0, -7).toLowerCase()}Capture`;
  } else if (key.endsWith('Passive')) {
    rest = `${rest.slice(0, -6).toLowerCase()}Passive`;
  } else if (key.endsWith('Once')) {
    rest = `${rest.slice(0, -4).toLowerCase()}Once`;
  } else {
    rest = rest.toLowerCase();
  }
  return `${key.slice(0, 3)}${rest}`;
}

export function createEventProxy(listener: any) {
  // 仅基准实验：__VUACT_BENCH_NO_PROXY__=true 时跳过 proxy 创建/缓存
  // 直接返回原 listener。Node-only benchmark 中事件不会真的派发，
  // 因此可用于量化 proxy 创建本身在 mount 阶段的耗时上限。
  if (__DEV__ && (globalThis as any).__VUACT_BENCH_NO_PROXY__) {
    return listener;
  }
  let proxy = listener._$proxy;
  if (!proxy) {
    if (__DEV__) {
      (globalThis as any).__VUACT_BENCH_RECORD__?.('event.proxy.created');
    }
    proxy = (event: Event) => {
      return listener(createSyntheticEvent(event));
    };
    listener._$proxy = proxy;
  } else {
    if (__DEV__) {
      (globalThis as any).__VUACT_BENCH_RECORD__?.('event.proxy.reused');
    }
  }
  return proxy;
}

export const CHANGE_EVENT_ELEMENTS: Record<string, boolean> = {
  input: true,
  select: true,
  textarea: true,
};

const DELAY_CHANGE_INPUT_TYPES: Record<string, boolean> = {
  text: true,
  email: true,
  // XXX 加减箭头点击时是会立即触发 change 的
  number: true,
  password: true,
  search: true,
  tel: true,
  url: true,
  datetime: true,
};

function isDelayChangeInputType(type: string | undefined) {
  return !type || !!DELAY_CHANGE_INPUT_TYPES[type];
}

const CHANGE_EVENT_NAMES: Record<string, boolean> = {
  onChange: true,
  onChangeCapture: true,
  onChangePassive: true,
  onChangeOnce: true,
};

export function onInputForChange(e: Event) {
  const target = e.target as HTMLElement;
  if (
    target &&
    (target.tagName !== 'INPUT' ||
      isDelayChangeInputType((target as HTMLInputElement).type))
  ) {
    target.dispatchEvent(
      new Event('change', {
        bubbles: true,
        cancelable: true,
      })
    );
  }
}

export function processEventProp(
  key: string,
  prop: any,
  props: Record<string, any>,
  type: string
) {
  key = normalizeEventPropKey(key);
  if (!CHANGE_EVENT_ELEMENTS[type]) {
    props[key] = prop && createEventProxy(prop);
  } else if (key === 'onInput') {
    if (prop) {
      if (__DEV__ && (globalThis as any).__VUACT_BENCH_NO_PROXY__) {
        // bypass proxy 创建路径，便于 A/B 量化 proxy 自身开销
        props.onInput = prop;
        return;
      }
      let proxy = prop._$proxy;
      if (!proxy) {
        if (__DEV__) {
          (globalThis as any).__VUACT_BENCH_RECORD__?.('event.proxy.created');
        }
        proxy = (event: Event) => {
          try {
            return prop(createSyntheticEvent(event));
          } finally {
            onInputForChange(event);
          }
        };
        prop._$proxy = proxy;
      } else {
        if (__DEV__) {
          (globalThis as any).__VUACT_BENCH_RECORD__?.('event.proxy.reused');
        }
      }
      props.onInput = proxy;
    }
  } else {
    props[key] = prop && createEventProxy(prop);
    if (CHANGE_EVENT_NAMES[key] && !props.onInput) {
      props.onInput = onInputForChange;
    }
  }
}

export function createSyntheticEvent(ev: Event) {
  const cachedEvent = syntheticEventCache.get(ev);
  if (cachedEvent) {
    return cachedEvent;
  }

  const event = ev as SyntheticEvent;
  // Vue's patchEvent stamps `_vts` with Date.now() on the first listener and
  // skips any handler whose `attached` timestamp is within the same millisecond.
  // React dispatches to every current listener, so mark the event as already
  // handled with a time far in the future to avoid dropping bubble listeners
  // attached in the same millisecond.
  (event as any)._vts = Number.POSITIVE_INFINITY;
  event.persist = EMPTY_FUNC;
  event.isPropagationStopped = isPropagationStopped;
  event.isDefaultPrevented = isDefaultPrevented;
  event.nativeEvent = ev;

  // DOM Event 的 getter 和方法会校验 receiver。rc-input 等库会通过
  // Object.create(event) 克隆 SyntheticEvent，因此始终用原生事件读取和调用。
  const boundMethods = new Map<PropertyKey, Function>();
  const syntheticEvent = new Proxy(event, {
    get(target, key) {
      const value = Reflect.get(target, key, target);
      if (typeof value !== 'function' || key === 'constructor') {
        return value;
      }

      const cachedMethod = boundMethods.get(key);
      if (cachedMethod) {
        return cachedMethod;
      }

      const boundMethod = value.bind(target);
      boundMethods.set(key, boundMethod);
      return boundMethod;
    },
    set(target, key, value) {
      return Reflect.set(target, key, value, target);
    },
  });

  syntheticEventCache.set(ev, syntheticEvent);
  syntheticEventCache.set(syntheticEvent, syntheticEvent);
  return syntheticEvent;
}

function isPropagationStopped(this: SyntheticEvent) {
  return this.cancelBubble;
}

function isDefaultPrevented(this: SyntheticEvent) {
  return this.defaultPrevented;
}
