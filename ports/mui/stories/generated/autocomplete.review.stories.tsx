import { h } from 'vue';

export default {
  title: 'Generated/Review/Autocomplete',
};

export const NeedsReview = {
  render: () => ({
    setup() {
      return () =>
        h('section', { style: 'padding: 24px; font-family: sans-serif;' }, [
          h('h2', 'Autocomplete 需要人工审阅'),
          h(
            'p',
            'Autocomplete 的 onChange 接收 event、value、reason、details，多参数语义需人工确认。'
          ),
        ]);
    },
  }),
};
