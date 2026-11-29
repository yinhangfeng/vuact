// overlay 类组件名称模式：浮层、对话框、抽屉、提示等需要交互测试的组件。
const OVERLAY_NAME_PATTERN =
  /(Modal|Dialog|Drawer|Tooltip|Popover|Popconfirm|Notification|Message|Alert|Toast)/i;

// 表示"打开/可见"语义的布尔 prop 名称，命中即认为组件具备 overlay 行为。
const OVERLAY_PROP_NAMES = new Set([
  'open',
  'visible',
  'show',
  'opened',
  'isOpen',
  'isVisible',
]);

// 表示"打开状态变化"事件的 prop 名称片段。
const OVERLAY_EVENT_PATTERN = /(open|visible)change/i;

/**
 * 判断组件是否需要 Playwright e2e 样板。
 * 启发式：组件名命中 overlay 模式、或 case 中存在 open/visible 类布尔 prop / OpenChange 事件。
 * hints.forceE2e / hints.skipE2e 可强制覆盖启发式结果，skipE2e 优先级最高。
 *
 * @param {{ component: { name: string, cases?: Array<{ kind: string, name?: string }> }, hints?: { forceE2e?: boolean, skipE2e?: boolean } }} input
 * @returns {boolean}
 */
export function needsE2e({ component, hints = {} } = {}) {
  if (hints.skipE2e) {
    return false;
  }
  if (hints.forceE2e) {
    return true;
  }
  if (!component) {
    return false;
  }
  if (OVERLAY_NAME_PATTERN.test(component.name ?? '')) {
    return true;
  }
  for (const item of component.cases ?? []) {
    const name = item?.name;
    if (!name) continue;
    if (item.kind === 'model' && OVERLAY_PROP_NAMES.has(name)) {
      return true;
    }
    if (item.kind === 'event' && OVERLAY_EVENT_PATTERN.test(name)) {
      return true;
    }
  }
  return false;
}
