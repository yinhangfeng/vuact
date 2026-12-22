import { inject, provide, shallowRef, type InjectionKey } from 'vue';
import { addTransitionEndCallback, isInTransition } from 'vuact';
import type { FormStatus } from 'react-dom';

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
