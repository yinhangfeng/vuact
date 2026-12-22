import { describe, expect, it } from 'vitest';
import React, { act, startTransition } from 'vuact';
import { createRoot } from '../root';
import { requestFormReset } from '../react-dom';

function submit(form: HTMLFormElement) {
  return form.dispatchEvent(
    new Event('submit', { bubbles: true, cancelable: true })
  );
}

describe('React 19 form reset support', () => {
  it('throws for forms not managed by React', async () => {
    expect(() => requestFormReset(document.createElement('form'))).toThrow(
      'Invalid form element.'
    );
    const container = document.createElement('div');
    const root = createRoot(container);
    await act(() => root.render(React.createElement('div')));
    expect(() =>
      requestFormReset(container.firstElementChild as HTMLFormElement)
    ).toThrow('Invalid form element.');
    root.unmount();
  });

  it('resets managed forms outside a transition and fires onReset', async () => {
    const formRef = React.createRef<HTMLFormElement>();
    const inputRef = React.createRef<HTMLInputElement>();
    let resets = 0;

    function App() {
      return React.createElement(
        'form',
        { ref: formRef, onReset: () => resets++ },
        React.createElement('input', {
          ref: inputRef,
          defaultValue: 'initial',
        })
      );
    }

    const container = document.createElement('div');
    const root = createRoot(container);
    await act(() => root.render(React.createElement(App)));
    inputRef.current!.value = 'updated';

    await act(() => {
      requestFormReset(formRef.current!);
    });

    expect(inputRef.current!.value).toBe('initial');
    expect(resets).toBe(1);
    root.unmount();
  });

  it('defers requestFormReset until the active transition completes', async () => {
    const formRef = React.createRef<HTMLFormElement>();
    const inputRef = React.createRef<HTMLInputElement>();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });

    function App() {
      return React.createElement(
        'form',
        { ref: formRef },
        React.createElement('input', {
          ref: inputRef,
          defaultValue: 'initial',
        })
      );
    }

    const container = document.createElement('div');
    const root = createRoot(container);
    await act(() => root.render(React.createElement(App)));
    inputRef.current!.value = 'updated';

    await act(() => {
      startTransition((async () => {
        requestFormReset(formRef.current!);
        await gate;
      }) as any);
    });
    expect(inputRef.current!.value).toBe('updated');

    release();
    await act(async () => {
      await gate;
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(inputRef.current!.value).toBe('initial');
    root.unmount();
  });

  it('automatically resets the form when a form action completes', async () => {
    const formRef = React.createRef<HTMLFormElement>();
    const inputRef = React.createRef<HTMLInputElement>();
    let release!: () => void;
    let resets = 0;

    function App() {
      return React.createElement(
        'form',
        {
          ref: formRef,
          action: () =>
            new Promise<void>((resolve) => {
              release = resolve;
            }),
          onReset: () => resets++,
        },
        React.createElement('input', {
          ref: inputRef,
          defaultValue: 'initial',
        })
      );
    }

    const container = document.createElement('div');
    const root = createRoot(container);
    await act(() => root.render(React.createElement(App)));
    inputRef.current!.value = 'updated';

    await act(() => {
      submit(formRef.current!);
    });
    expect(inputRef.current!.value).toBe('updated');

    release();
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(inputRef.current!.value).toBe('initial');
    expect(resets).toBe(1);
    root.unmount();
  });

  it('fires onReset for controlled inputs during automatic reset', async () => {
    const formRef = React.createRef<HTMLFormElement>();
    const inputRef = React.createRef<HTMLInputElement>();
    let setValue!: (value: string) => void;
    let release!: () => void;
    const defaultValue = '0';

    function App() {
      const [value, _setValue] = React.useState(defaultValue);
      setValue = _setValue;
      return React.createElement(
        'form',
        {
          ref: formRef,
          action: () =>
            new Promise<void>((resolve) => {
              release = resolve;
            }),
          onReset: () => setValue(defaultValue),
        },
        React.createElement('input', {
          ref: inputRef,
          value,
          onChange: (event: any) => setValue(event.currentTarget.value),
        })
      );
    }

    const container = document.createElement('div');
    const root = createRoot(container);
    await act(() => root.render(React.createElement(App)));
    await act(() => setValue('3'));
    expect(inputRef.current!.value).toBe('3');
    inputRef.current!.value = '4';

    await act(() => {
      submit(formRef.current!);
    });
    expect(inputRef.current!.value).toBe('4');

    release();
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(inputRef.current!.value).toBe('0');
    root.unmount();
  });

  it('resets uncontrolled inputs to the updated defaultValue after action updates', async () => {
    const formRef = React.createRef<HTMLFormElement>();
    const inputRef = React.createRef<HTMLInputElement>();
    let setDefault!: (value: string) => void;
    let release!: () => void;

    function App() {
      const [defaultValue, _setDefault] = React.useState('initial');
      setDefault = _setDefault;
      return React.createElement(
        'form',
        {
          ref: formRef,
          action: async () => {
            await new Promise<void>((resolve) => {
              release = resolve;
            });
            startTransition(() => setDefault('updated'));
          },
        },
        React.createElement('input', {
          ref: inputRef,
          name: 'username',
          defaultValue,
        })
      );
    }

    const container = document.createElement('div');
    const root = createRoot(container);
    await act(() => root.render(React.createElement(App)));
    inputRef.current!.value = 'dirty';

    await act(() => {
      submit(formRef.current!);
    });
    expect(inputRef.current!.value).toBe('dirty');

    release();
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
    expect(inputRef.current!.value).toBe('updated');
    root.unmount();
  });
});
