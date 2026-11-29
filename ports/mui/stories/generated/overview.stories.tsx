import { defineComponent, h } from 'vue';

const Overview = defineComponent({
  name: 'muiMaterialPortOverview',
  setup() {
    return () =>
      h('section', { style: 'font-family: sans-serif; padding: 24px;' }, [
        h('h1', '@vuact/mui'),
        h('p', 'React UI 库 @mui/material 的 Vuact port 已创建。'),
        h(
          'p',
          '后续 story generator 会在 stories/generated 中补齐全组件 stories。'
        ),
      ]);
  },
});

export default {
  title: 'Port/Overview',
  component: Overview,
};

export const Scaffolded = {
  render: () => ({
    components: { Overview },
    template: '<Overview />',
  }),
};
