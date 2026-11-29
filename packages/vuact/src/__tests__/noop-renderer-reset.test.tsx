import { describe, expect, it, vi } from 'vitest';
// @ts-ignore Vitest resolves this package through the repository alias.
import ReactNoop from 'react-noop-renderer';
import { act, createElement } from 'vuact';

describe('noop renderer reset', () => {
  it('unmounts existing roots before clearing the registry', async () => {
    const ref = vi.fn();
    const root = ReactNoop.createRoot('reset-test');
    await act(() => root.render(createElement('div', { ref })));

    expect(ref).toHaveBeenCalledWith(expect.any(HTMLElement));

    ReactNoop._reset();

    expect(ref).toHaveBeenLastCalledWith(null);
  });
});
