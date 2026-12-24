import type { Meta } from '@storybook/vue3-vite';

const meta: Meta = {
  title: 'Generated/Review/Upload',
};

export default meta;

export const NeedsReview = {
  render: () => ({
    setup() {
      return () => (
        <section style="padding: 24px; font-family: sans-serif;">
          <h2>Upload 需要人工审阅</h2>
          <p>onChange 回调签名无法安全推断为简单 v-model</p>
        </section>
      );
    },
  }),
};
