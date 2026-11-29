import { h } from 'vue';

export default {
  title: 'Generated/Review/Dialog',
};

export const NeedsReview = {
  render: () => ({
    setup() {
      return () =>
        h('section', { style: 'padding: 24px; font-family: sans-serif;' }, [
          h('h2', 'Dialog 需要人工审阅'),
          h(
            'p',
            'Dialog 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。'
          ),
        ]);
    },
  }),
};
