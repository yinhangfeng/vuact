import { h } from 'vue';

export default {
  title: 'Generated/Review/Drawer',
};

export const NeedsReview = {
  render: () => ({
    setup() {
      return () =>
        h('section', { style: 'padding: 24px; font-family: sans-serif;' }, [
          h('h2', 'Drawer 需要人工审阅'),
          h(
            'p',
            'Drawer 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。'
          ),
        ]);
    },
  }),
};
