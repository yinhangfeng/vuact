import { h } from 'vue';

export default {
  title: 'Generated/Review/Upload',
};

export const NeedsReview = {
  render: () => ({
    setup() {
      return () =>
        h('section', { style: 'padding: 24px; font-family: sans-serif;' }, [
          h('h2', 'Upload 需要人工审阅'),
          h('p', 'onChange 回调签名无法安全推断为简单 v-model'),
        ]);
    },
  }),
};
