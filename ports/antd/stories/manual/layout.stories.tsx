import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import {
  Button,
  Layout,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  LayoutSider,
  Menu,
} from '../../src';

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

// CollapsibleOverlay 复刻 upstream demo/collapsible-overlay.tsx（简化图标为文字符号）
export const CollapsibleOverlay: Story = {
  render: () => {
    const collapsed = ref(false);
    const menuItems = Array.from({ length: 4 }, (_, index) => ({
      key: String(index + 1),
      label: `nav ${index + 1}`,
    }));
    return {
      setup: () => () => (
        <section data-testid="layout-collapsible-overlay-story">
          <Layout style={{ position: 'relative', minHeight: '320px' }}>
            <LayoutSider
              collapsible
              collapsed={collapsed.value}
              collapsedWidth={0}
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                insetInlineStart: 0,
                zIndex: 10,
              }}
              trigger={collapsed.value ? '»' : '«'}
              onCollapse={(value: boolean) => {
                collapsed.value = value;
              }}
            >
              <Menu
                theme="dark"
                mode="inline"
                defaultSelectedKeys={['1']}
                items={menuItems}
              />
            </LayoutSider>
            <Layout>
              <LayoutHeader style={{ padding: 0, background: '#fff' }} />
              <LayoutContent style={{ margin: '24px 16px 0' }}>
                <div
                  style={{
                    padding: '24px',
                    minHeight: '220px',
                    background: '#fff',
                  }}
                >
                  Content keeps its full width when the sider overlays it.
                </div>
              </LayoutContent>
              <LayoutFooter style={{ textAlign: 'center' }}>
                Ant Design ©2026 Created by Ant UED
              </LayoutFooter>
            </Layout>
          </Layout>
        </section>
      ),
    };
  },
};
