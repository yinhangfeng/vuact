import {
  defineComponent,
  h,
  type PropType,
  computed,
  getCurrentInstance,
  callWithErrorHandling,
  ErrorCodes,
  onBeforeUnmount,
} from 'vue';
import { enableTrustedTypesIntegration } from 'vuact-shared/src/ReactFeatureFlags';
import {
  addTransitionEndCallback,
  flushJobs,
  getTransitionRunningCount,
  startTransitionWithCallback,
  whenTransitionSuspenseSettled,
  hasPendingTransitionSuspense,
  getTransitionUpdateVersion,
} from 'vuact';
import {
  registerManagedForm,
  requestFormReset,
  sharedNotPendingObject,
  unregisterManagedForm,
  useProvideFormStatus,
} from './use-form-status';

type FormAction = string | ((data: FormData) => any) | null;

export function normalizeFormAction(action: unknown): FormAction {
  if (typeof action === 'function' || typeof action === 'string') {
    return action as FormAction;
  }
  if (
    action == null ||
    typeof action === 'boolean' ||
    typeof action === 'symbol'
  ) {
    return null;
  }
  return (enableTrustedTypesIntegration ? action : String(action)) as any;
}

function getCustomActionFields(action: unknown): any {
  if (
    typeof action === 'function' &&
    typeof (action as any).$$FORM_ACTION === 'function'
  ) {
    try {
      const fields = (action as any).$$FORM_ACTION('F');
      if (fields) {
        return fields;
      }
    } catch {
      // Fall through to client replay.
    }
  }
  return null;
}

function buildHiddenInputs(data: any): any[] {
  const inputs: any[] = [];
  if (data && typeof data.forEach === 'function') {
    data.forEach((value: any, key: any) => {
      inputs.push(
        h('input', {
          type: 'hidden',
          name: String(key),
          value: String(value),
        })
      );
    });
  }
  return inputs;
}

function hasSuspenseBoundary(vnode: any): boolean {
  if (!vnode || typeof vnode !== 'object') {
    return false;
  }
  const type = vnode.type;
  if (type?.__vuactSuspense || type?.name === 'Suspense') {
    return true;
  }
  if (vnode.component && hasSuspenseBoundary(vnode.component.subTree)) {
    return true;
  }
  const children = vnode.children;
  if (Array.isArray(children)) {
    for (const child of children) {
      if (hasSuspenseBoundary(child)) {
        return true;
      }
    }
  } else if (children && typeof children === 'object') {
    if (hasSuspenseBoundary(children)) {
      return true;
    }
  }
  return false;
}

export default defineComponent({
  name: 'Form',
  props: {
    action: {
      type: [String, Function] as PropType<
        string | ((data: FormData) => any) | null
      >,
      required: false,
      default: null,
    },
  },
  inheritAttrs: false,
  setup(props, { slots, attrs }) {
    const instance = getCurrentInstance()!;

    const actionProp = computed(() => {
      const { action } = props;
      if (typeof action === 'function') {
        return (
          "javascript:throw new Error('" +
          'A React form was unexpectedly submitted. If you called form.submit() manually, ' +
          "consider using form.requestSubmit() instead. If you\\'re trying to use " +
          'event.stopPropagation() in a submit event handler, consider also calling ' +
          'event.preventDefault().' +
          "')"
        );
      }
      return action;
    });
    const customActionFields = computed(() => {
      if (typeof props.action !== 'function') {
        return null;
      }
      return getCustomActionFields(props.action);
    });

    const formStatusContext = useProvideFormStatus();

    function handleSubmit(event: SubmitEvent) {
      const form = event.target as HTMLFormElement;
      // Ignore submit events bubbled from a nested root/portal's own form.
      if (managedFormEl && form !== managedFormEl) {
        return;
      }

      if (attrs.onSubmit) {
        (attrs.onSubmit as any)(event);
      }

      let action = normalizeFormAction(props.action);
      const submitter = event.submitter as HTMLElement | null;
      if (submitter) {
        const submitterAction =
          '_$formAction' in submitter
            ? (submitter as any)._$formAction
            : submitter.getAttribute?.('formaction');
        const normalizedSubmitterAction = normalizeFormAction(submitterAction);
        if (normalizedSubmitterAction) {
          action = normalizedSubmitterAction;
        }
      }

      if (event.defaultPrevented) {
        if (getTransitionRunningCount() > 0) {
          formStatusContext.value = {
            pending: true,
            data: new FormData(form),
            method: form.method,
            action,
          };

          addTransitionEndCallback(() => {
            formStatusContext.value = sharedNotPendingObject;
          });
        }
      } else if (typeof action === 'function') {
        event.preventDefault();

        // A function formAction on the submitter cannot encode its name/value
        // into FormData, so React excludes the submitter in that case.
        const excludeSubmitter =
          submitter != null &&
          typeof (submitter as any)._$formAction === 'function';
        const formData = excludeSubmitter
          ? new FormData(form)
          : new FormData(form, submitter ?? null);
        formStatusContext.value = {
          pending: true,
          data: formData,
          method: form.method,
          action,
        };
        const transitionUpdateVersionBefore = getTransitionUpdateVersion();

        startTransitionWithCallback(
          () => {
            requestFormReset(form);
            try {
              return action(formData);
            } finally {
              flushJobs();
            }
          },
          (error) => {
            const resetStatus = () => {
              formStatusContext.value = sharedNotPendingObject;
            };
            const resetStatusAndFlush = () => {
              resetStatus();
              flushJobs();
            };
            if (error !== undefined) {
              resetStatus();
              callWithErrorHandling(
                () => {
                  throw error;
                },
                instance,
                ErrorCodes.RENDER_FUNCTION
              );
            } else if (
              getTransitionUpdateVersion() === transitionUpdateVersionBefore ||
              !hasSuspenseBoundary(instance.subTree)
            ) {
              resetStatusAndFlush();
            } else {
              // The transition update itself was deferred to a Vue flush. Let
              // that flush render first, then keep pending status if a
              // Transition Suspense update is waiting for its thenable.
              queueMicrotask(() => {
                if (hasPendingTransitionSuspense()) {
                  whenTransitionSuspenseSettled(resetStatusAndFlush);
                } else {
                  resetStatusAndFlush();
                }
              });
            }
          }
        );
      }
    }

    let managedFormEl: HTMLFormElement | null = null;

    function formRef(el: any) {
      if (managedFormEl) {
        unregisterManagedForm(managedFormEl);
      }
      managedFormEl = el || null;
      if (managedFormEl) {
        registerManagedForm(managedFormEl);
      }
      // @private
      instance.exposeProxy = instance.exposed = el || {};
    }

    onBeforeUnmount(() => {
      if (managedFormEl) {
        unregisterManagedForm(managedFormEl);
        managedFormEl = null;
      }
    });

    return () => {
      const customFields = customActionFields.value;
      const formProps: Record<string, any> = {
        ref: formRef,
        action: actionProp.value,
        ...attrs,
        onSubmit: handleSubmit,
      };
      let hiddenInputs: any[] = [];
      if (customFields) {
        formProps.action = customFields.action || '';
        if (customFields.method != null) {
          formProps.method = customFields.method;
        }
        if (customFields.encType != null) {
          formProps.encType = customFields.encType;
        }
        if (customFields.target != null) {
          formProps.target = customFields.target;
        }
        if (customFields.name != null) {
          hiddenInputs.push(
            h('input', {
              type: 'hidden',
              name: customFields.name,
            })
          );
        }
        hiddenInputs = hiddenInputs.concat(
          buildHiddenInputs(customFields.data)
        );
      }
      const slotChildren = slots.default?.();
      const children =
        hiddenInputs.length > 0
          ? [
              ...hiddenInputs,
              ...(Array.isArray(slotChildren)
                ? slotChildren
                : slotChildren == null
                  ? []
                  : [slotChildren]),
            ]
          : slotChildren;
      return h('form', formProps, children);
    };
  },
});
