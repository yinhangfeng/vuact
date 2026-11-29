import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Button, Layout } from '../../src';

const meta: Meta = {
  title: 'Manual/Layout',
};

export default meta;

type Story = StoryObj;

const regionStyle = (background: string, lineHeight = '64px') =>
  ({
    textAlign: 'center',
    color: '#fff',
    minHeight: lineHeight,
    lineHeight,
    background,
  }) as const;

const layoutBlockStyle = {
  borderRadius: 8,
  overflow: 'hidden',
  width: 'calc(50% - 8px)',
  maxWidth: 'calc(50% - 8px)',
  minWidth: 280,
};

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="layout-manual-story">
        <p data-testid="layout-story-marker">Layout manual coverage</p>
        <Layout>布局内容区域</Layout>
      </section>
    ),
  }),
};

export const RegionGrid: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="layout-region-grid-story">
        <Layout>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
            <section style={layoutBlockStyle}>
              <header style={regionStyle('#4096ff')}>Header</header>
              <main style={regionStyle('#0958d9', '120px')}>Content</main>
              <footer style={regionStyle('#4096ff')}>Footer</footer>
            </section>
            <section style={layoutBlockStyle}>
              <header style={regionStyle('#4096ff')}>Header</header>
              <div style={{ display: 'flex' }}>
                <aside
                  style={{
                    ...regionStyle('#1677ff', '120px'),
                    width: '25%',
                  }}
                >
                  Sider
                </aside>
                <main
                  style={{
                    ...regionStyle('#0958d9', '120px'),
                    flex: 1,
                  }}
                >
                  Content
                </main>
              </div>
              <footer style={regionStyle('#4096ff')}>Footer</footer>
            </section>
          </div>
        </Layout>
      </section>
    ),
  }),
};

export const CollapsibleShell: Story = {
  render: () => ({
    setup: () => {
      const collapsed = ref(false);

      return () => (
        <section data-testid="layout-collapsible-story">
          <p data-testid="layout-collapsed-state">
            {collapsed.value ? 'collapsed' : 'expanded'}
          </p>
          <Layout>
            <div
              style={{
                display: 'flex',
                minHeight: 280,
                borderRadius: 8,
                overflow: 'hidden',
              }}
            >
              <aside
                style={{
                  width: collapsed.value ? 80 : 180,
                  transition: 'width 0.2s',
                  color: '#fff',
                  background: '#001529',
                  padding: 16,
                }}
              >
                <div>{collapsed.value ? 'Nav' : 'nav 1 / nav 2 / nav 3'}</div>
              </aside>
              <main style={{ flex: 1, background: '#f5f5f5' }}>
                <header style={{ height: 64, padding: 12, background: '#fff' }}>
                  <span>Toggle sider</span>
                </header>
                <section
                  style={{
                    margin: 16,
                    padding: 24,
                    minHeight: 160,
                    background: '#fff',
                  }}
                >
                  Content
                </section>
              </main>
            </div>
          </Layout>
          <Button
            style={{ marginTop: '12px' }}
            onClick={() => {
              collapsed.value = !collapsed.value;
            }}
          >
            Toggle sider
          </Button>
        </section>
      );
    },
  }),
};
