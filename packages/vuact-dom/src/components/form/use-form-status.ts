import { inject, provide, shallowRef, type InjectionKey } from 'vue';
import { addTransitionEndCallback, isInTransition } from 'vuact';

/**
 * `useFormStatus()` 的返回值。类型自持，不从 `react-dom` 借：
 *
 * - `@types/react-dom` 18 只在 `canary.d.ts` 里声明它，主入口没有；
 * - 19 把它提成 `FormStatusPending | FormStatusNotPending` 的判别联合，且
 *   pending 分支不允许 `action: null`，而我们在表单没有 action 时就是 null。
 *
 * 两个大版本下都要能编译，签名就写死成这个（React 18 canary 的形状）。
 */
export interface FormStatus {
  pending: boolean;
  data: FormData | null;
  method: string | null;
  action: string | ((formData: FormData) => void | Promise<void>) | null;
}

interface FormStatusContext {
  value: FormStatus;
}

const FormStatusInjectionKey: InjectionKey<FormStatusContext> =
  Symbol('FormStatus');

export const sharedNotPendingObject: FormStatus = {
  pending: false,
  data: null,
  method: null,
  action: null,
};

const defaultFormStatusContext = {
  value: sharedNotPendingObject,
};

export function useProvideFormStatus() {
  const context: FormStatusContext = shallowRef(sharedNotPendingObject);
  provide(FormStatusInjectionKey, context);
  return context;
}

export function useFormStatus() {
  const formStatusContext = inject(
    FormStatusInjectionKey,
    defaultFormStatusContext
  );
  return formStatusContext.value;
}

const managedForms = new WeakSet<HTMLFormElement>();

export function registerManagedForm(form: HTMLFormElement) {
  managedForms.add(form);
}

export function unregisterManagedForm(form: HTMLFormElement) {
  managedForms.delete(form);
}

function resetManagedForm(form: HTMLFormElement) {
  if (!managedForms.has(form)) {
    return;
  }
  form.reset();
}

export function requestFormReset(form: HTMLFormElement) {
  if (!managedForms.has(form)) {
    throw new Error(
      'Invalid form element. requestFormReset must be passed a form that was rendered by React.'
    );
  }

  if (!isInTransition()) {
    if (__DEV__) {
      console.error(
        'requestFormReset was called outside a transition or action. ' +
          'To fix, move to an action, or wrap with startTransition.'
      );
    }
    resetManagedForm(form);
    return;
  }

  addTransitionEndCallback(() => resetManagedForm(form));
}
