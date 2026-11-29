import { describe, it, expect } from 'vitest';
import { createVueJsxRuntime } from './node-framework-benchmark/vue-jsx-runtime';
import { findElementsByType } from './node-framework-benchmark/host';

describe('debug', () => {
  it('renders correctly', async () => {
    const runtime = await createVueJsxRuntime({ seed: 1, profile: true });
    await runtime.renderInitial();
    console.log('Snapshot after initial render:', runtime.snapshot());
    await runtime.dispatch({ type: 'run', count: 3 });
    console.log('State after run:', runtime.getState());
    console.log('Snapshot after run:', runtime.snapshot());
    const snapshot = runtime.snapshot();
    const rows = findElementsByType(snapshot, 'tr');
    console.log('Rows found:', rows);
    expect(rows).toHaveLength(3);
    runtime.dispose();
  });
});
