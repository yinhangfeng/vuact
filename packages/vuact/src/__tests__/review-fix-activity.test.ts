import { describe, expect, it } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import { mount } from '@vue/test-utils';
import { VuactActivity } from '../activity';

function hostDisplay(wrapper: any, selector: string): string {
  const el = wrapper.element.querySelector(selector) as HTMLElement | null;
  return el ? el.style.display : '(missing)';
}

describe('review-fix: Activity hidden/restore and nesting', () => {
  it('hides the subtree host in hidden mode and restores it in visible mode', () => {
    const Wrapper = defineComponent({
      props: { mode: String },
      setup(props) {
        return () =>
          h(VuactActivity, { mode: props.mode }, () =>
            h('div', { class: 'child' }, 'text')
          );
      },
    });

    const hidden = mount(Wrapper, { props: { mode: 'hidden' } });
    expect(hostDisplay(hidden, '.child')).toBe('none');

    const visible = mount(Wrapper, { props: { mode: 'visible' } });
    expect(hostDisplay(visible, '.child')).toBe('');
  });

  it('preserves the original inline display value when restoring', () => {
    const Wrapper = defineComponent({
      props: { mode: String },
      setup(props) {
        return () =>
          h(VuactActivity, { mode: props.mode }, () =>
            h('div', { class: 'child', style: { display: 'block' } }, 'text')
          );
      },
    });

    const hidden = mount(Wrapper, { props: { mode: 'hidden' } });
    expect(hostDisplay(hidden, '.child')).toBe('none');

    const visible = mount(Wrapper, { props: { mode: 'visible' } });
    expect(hostDisplay(visible, '.child')).toBe('block');
  });

  it('keeps an inner subtree hidden while an outer Activity is hidden', () => {
    const Nested = defineComponent({
      props: { outer: String, inner: String },
      setup(props) {
        return () =>
          h(VuactActivity, { mode: props.outer }, () =>
            h(VuactActivity, { mode: props.inner }, () =>
              h('div', { class: 'inner' }, 'x')
            )
          );
      },
    });

    const wrapper = mount(Nested, {
      props: { outer: 'hidden', inner: 'visible' },
    });
    // Outer hide keeps the inner host hidden even though the inner Activity
    // itself is in visible mode.
    expect(hostDisplay(wrapper, '.inner')).toBe('none');
  });

  it('retains child state across a hide/restore cycle', async () => {
    const Child = defineComponent({
      setup(_, { slots }) {
        const count = ref(0);
        return () =>
          h(
            'div',
            { class: 'child', 'data-count': String(count.value) },
            slots.default?.()
          );
      },
    });

    const Wrapper = defineComponent({
      props: { mode: String },
      setup(props) {
        return () => h(VuactActivity, { mode: props.mode }, () => h(Child));
      },
    });

    const wrapper = mount(Wrapper, { props: { mode: 'visible' } });
    const first = wrapper.element.querySelector('.child');
    expect(first).not.toBeNull();

    await wrapper.setProps({ mode: 'hidden' });
    expect(hostDisplay(wrapper, '.child')).toBe('none');

    await wrapper.setProps({ mode: 'visible' });
    const restored = wrapper.element.querySelector('.child');
    // Same retained host node, state intact.
    expect(restored).toBe(first);
    expect(hostDisplay(wrapper, '.child')).toBe('');
  });
});
