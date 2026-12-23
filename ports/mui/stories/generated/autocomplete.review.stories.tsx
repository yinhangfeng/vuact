import type { Meta } from '@storybook/vue3-vite';

const meta: Meta = {
  title: 'Generated/Review/Autocomplete',
};

export default meta;

export const NeedsReview = {
  render: () => ({
    setup() {
      return () => (
        <section style="padding: 24px; font-family: sans-serif;">
          <h2>Autocomplete 需要人工审阅</h2>
          <p>
            Autocomplete 的 onChange 接收
            event、value、reason、details，多参数语义需人工确认。
          </p>
        </section>
      );
    },
  }),
};
