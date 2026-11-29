import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { List } from '../../src';

const meta: Meta = {
  title: 'Manual/List',
};

export default meta;

type Story = StoryObj;

const avatarData = [
  { title: 'Ant Design Title 1' },
  { title: 'Ant Design Title 2' },
  { title: 'Ant Design Title 3' },
  { title: 'Ant Design Title 4' },
];

const newsData = [
  'Racing car sprays burning fuel into crowd.',
  'Japanese princess to wed commoner.',
  'Australian walks 100km after outback crash.',
  'Man charged over missing wedding girl.',
  'Los Angeles battles huge wildfires.',
];

const gridData = [
  { title: 'Title 1' },
  { title: 'Title 2' },
  { title: 'Title 3' },
  { title: 'Title 4' },
];

const reactNode = (node: any) => vNodeToElement(node);

const itemCard = (title: string) =>
  reactNode(
    <article
      style={{
        border: '1px solid #f0f0f0',
        borderRadius: 8,
        padding: 16,
      }}
    >
      <h3>{title}</h3>
      <p>Card content</p>
    </article>
  );

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="list-manual-story">
        <p data-testid="list-story-marker">List manual coverage</p>
        <List
          dataSource={['任务一', '任务二']}
          renderItem={(item: unknown) => reactNode(<div>{String(item)}</div>)}
        />
      </section>
    ),
  }),
};

export const AvatarItems: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="list-avatar-story">
        <List
          itemLayout="horizontal"
          dataSource={avatarData}
          renderItem={(item: unknown, index: number) =>
            reactNode(
              <article
                style={{
                  display: 'flex',
                  gap: 12,
                  padding: '12px 0',
                  borderBottom: '1px solid #f0f0f0',
                }}
              >
                <img
                  alt={`avatar-${index}`}
                  src={`data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40"%3E%3Ccircle cx="20" cy="20" r="20" fill="%231677ff"/%3E%3Ctext x="14" y="26" fill="white"%3E${index}%3C/text%3E%3C/svg%3E`}
                  style={{ width: 40, height: 40, borderRadius: '50%' }}
                />
                <div>
                  <a href="https://ant.design">
                    {(item as (typeof avatarData)[number]).title}
                  </a>
                  <p>
                    Ant Design, a design language for background applications,
                    is refined by Ant UED Team
                  </p>
                </div>
              </article>
            )
          }
        />
      </section>
    ),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="list-size-story">
        <h3>Default Size</h3>
        <List
          header="Header"
          footer="Footer"
          bordered
          dataSource={newsData}
          renderItem={(item: unknown) =>
            reactNode(<div>[ITEM] {String(item)}</div>)
          }
        />
        <h3>Small Size</h3>
        <List
          size="small"
          header="Header"
          footer="Footer"
          bordered
          dataSource={newsData.slice(0, 2)}
          renderItem={(item: unknown) => reactNode(<div>{String(item)}</div>)}
        />
        <h3>Large Size</h3>
        <List
          size="large"
          header="Header"
          footer="Footer"
          bordered
          dataSource={newsData.slice(2, 4)}
          renderItem={(item: unknown) => reactNode(<div>{String(item)}</div>)}
        />
      </section>
    ),
  }),
};

export const GridCards: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="list-grid-story">
        <List
          grid={{ gutter: 16, column: 4 }}
          dataSource={gridData}
          renderItem={(item: unknown) =>
            itemCard((item as (typeof gridData)[number]).title)
          }
        />
      </section>
    ),
  }),
};
