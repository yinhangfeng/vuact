import { afterEach, describe, expect, it } from 'vitest';
import {
  APPEARING_SCOPE,
  ENTER_SCOPE,
  EXIT_SCOPE,
  FALLBACK_SCOPE,
  PARENT_ENTER_SCOPE,
  PARENT_EXIT_SCOPE,
  UPDATE_SCOPE,
  createEmptySSRVTState,
  createViewTransitionSSRState,
  getActiveSSRVTState,
  getClearedHostSSRVTState,
  getSuspenseContentSSRState,
  getSuspenseFallbackSSRState,
  resetSSRViewTransitionForTests,
  withActiveSSRVTState,
} from '../ssr-view-transition';

describe('review-fix: SSR ViewTransition bitmask state', () => {
  afterEach(() => {
    resetSSRViewTransitionForTests();
  });

  it('update class is recorded and reflected in the update subtree scope', () => {
    const state = createViewTransitionSSRState(
      createEmptySSRVTState(),
      { default: 'base', update: 'upd', name: 'pair' },
      '_R_0_'
    );

    expect(state.viewTransition!.update).toBe('upd');
    expect(state.tagScope & UPDATE_SCOPE).toBe(UPDATE_SCOPE);
  });

  it('enter class is kept only when the parent scope carries ENTER_SCOPE', () => {
    const bare = createViewTransitionSSRState(
      createEmptySSRVTState(),
      { enter: 'ent' },
      '_R_1_'
    );
    // No parent ENTER_SCOPE: enter is downgraded to none.
    expect(bare.viewTransition!.enter).toBe('none');

    const contentParent = getSuspenseContentSSRState(createEmptySSRVTState());
    const withEnter = createViewTransitionSSRState(
      contentParent,
      { enter: 'ent' },
      '_R_2_'
    );
    expect(withEnter.viewTransition!.enter).toBe('ent');
    expect(withEnter.tagScope & APPEARING_SCOPE).toBe(APPEARING_SCOPE);
  });

  it('exit class is kept only when the parent scope carries EXIT_SCOPE', () => {
    const bare = createViewTransitionSSRState(
      createEmptySSRVTState(),
      { exit: 'ext' },
      '_R_3_'
    );
    expect(bare.viewTransition!.exit).toBe('none');

    const fallbackParent = getSuspenseFallbackSSRState(createEmptySSRVTState());
    const withExit = createViewTransitionSSRState(
      fallbackParent,
      { exit: 'ext' },
      '_R_4_'
    );
    expect(withExit.viewTransition!.exit).toBe('ext');
  });

  it('fallback state carries fallback + exit scopes, content state carries enter scope', () => {
    const parent = createEmptySSRVTState();
    const fallback = getSuspenseFallbackSSRState(parent);
    expect(fallback.tagScope & FALLBACK_SCOPE).toBe(FALLBACK_SCOPE);
    expect(fallback.tagScope & EXIT_SCOPE).toBe(EXIT_SCOPE);

    const content = getSuspenseContentSSRState(parent);
    expect(content.tagScope & ENTER_SCOPE).toBe(ENTER_SCOPE);
  });

  it('cleared host state strips enter/exit scopes and drops the viewTransition', () => {
    const state = createViewTransitionSSRState(
      getSuspenseContentSSRState(createEmptySSRVTState()),
      { enter: 'ent' },
      '_R_5_'
    );
    const cleared = getClearedHostSSRVTState(state);

    expect(cleared.viewTransition).toBeNull();
    expect(cleared.tagScope & ENTER_SCOPE).toBe(0);
    expect(cleared.tagScope & EXIT_SCOPE).toBe(0);
  });

  it('parent enter/exit bits propagate only through a parent that carries them', () => {
    // Content scope gives ENTER_SCOPE; a ViewTransition with enter promotes
    // that to PARENT_ENTER_SCOPE for its own children.
    const contentParent = getSuspenseContentSSRState(createEmptySSRVTState());
    const middle = createViewTransitionSSRState(
      contentParent,
      { enter: 'ent' },
      '_R_6_'
    );
    expect(middle.tagScope & PARENT_ENTER_SCOPE).toBe(PARENT_ENTER_SCOPE);

    const child = createViewTransitionSSRState(
      middle,
      { parentEnter: 'pent' },
      '_R_7_'
    );
    expect(child.viewTransition!.parentEnter).toBe('pent');
    expect(child.tagScope & PARENT_ENTER_SCOPE).toBe(PARENT_ENTER_SCOPE);

    const rootChild = createViewTransitionSSRState(
      createEmptySSRVTState(),
      { parentEnter: 'pent', parentExit: 'pext' },
      '_R_8_'
    );
    expect(rootChild.tagScope & PARENT_ENTER_SCOPE).toBe(0);
    expect(rootChild.tagScope & PARENT_EXIT_SCOPE).toBe(0);
    expect(rootChild.viewTransition!.parentEnter).toBe('none');
    expect(rootChild.viewTransition!.parentExit).toBe('none');
  });

  it('withActiveSSRVTState restores the previous state and reset clears it', () => {
    const first = createViewTransitionSSRState(
      createEmptySSRVTState(),
      { update: 'upd' },
      '_R_9_'
    );
    const second = createViewTransitionSSRState(
      createEmptySSRVTState(),
      { enter: 'ent' },
      '_R_10_'
    );

    withActiveSSRVTState(first, () => {
      expect(getActiveSSRVTState()).toBe(first);
      withActiveSSRVTState(second, () => {
        expect(getActiveSSRVTState()).toBe(second);
      });
      expect(getActiveSSRVTState()).toBe(first);
    });

    resetSSRViewTransitionForTests();
    expect(getActiveSSRVTState()).toBeUndefined();
  });
});
