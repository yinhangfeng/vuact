export default {
  title: 'Port/Overview',
};

export const Scaffolded = {
  render: () => ({
    setup() {
      return () => (
        <section style="font-family: sans-serif; padding: 24px;">
          <h1>@vuact/antd</h1>
          <p>React UI 库 antd 的 Vuact port 已创建。</p>
          <p>
            后续 story generator 会在 stories/generated 中补齐全组件 stories。
          </p>
        </section>
      );
    },
  }),
};
