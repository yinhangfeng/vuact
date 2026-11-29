import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Card, Switch } from '../../src';

const meta: Meta = {
  title: 'Manual/Card',
};

export default meta;

type Story = StoryObj;

const cardContent = (...lines: string[]) => (
  <div>
    {lines.map((line, index) => (
      <p key={`${line}-${index}`}>{line}</p>
    ))}
  </div>
);

const moreLink = () => <a href="#">More</a>;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="card-manual-story">
        <p data-testid="card-story-marker">Card manual coverage</p>
        <Card title="项目概览">
          <span>本周活跃用户增长</span>
        </Card>
      </section>
    ),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="card-size-story">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Card title="Default size card" style={{ width: '300px' }}>
            {{
              extra: moreLink,
              default: () =>
                cardContent('Card content', 'Card content', 'Card content'),
            }}
          </Card>
          <Card size="small" title="Small size card" style={{ width: '300px' }}>
            {{
              extra: moreLink,
              default: () =>
                cardContent('Card content', 'Card content', 'Card content'),
            }}
          </Card>
        </div>
      </section>
    ),
  }),
};

export const InnerCards: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="card-inner-story">
        <Card title="Card title">
          <div>
            <section
              class="ant-card ant-card-type-inner"
              style={{ border: '1px solid #f0f0f0', borderRadius: '8px' }}
            >
              <h3>Inner Card title</h3>
              <p>Inner Card content</p>
              {moreLink()}
            </section>
            <section
              class="ant-card ant-card-type-inner"
              style={{
                border: '1px solid #f0f0f0',
                borderRadius: '8px',
                marginTop: '16px',
              }}
            >
              <h3>Inner Card title</h3>
              <p>Inner Card content</p>
              {moreLink()}
            </section>
          </div>
        </Card>
      </section>
    ),
  }),
};

export const LoadingControls: Story = {
  render: () => ({
    setup: () => {
      const loading = ref(true);

      return () => (
        <section data-testid="card-loading-story">
          <Switch
            checked={!loading.value}
            onUpdate:checked={(checked: boolean) => {
              loading.value = !checked;
            }}
          />
          <p data-testid="card-loading-state">
            {loading.value ? 'loading' : 'loaded'}
          </p>
          <Card loading={loading.value} style={{ minWidth: '300px' }}>
            <article>
              <h3>Card title</h3>
              <p>This is the description</p>
              <p>This is the description</p>
              <footer style={{ display: 'flex', gap: '8px' }}>
                <span>edit</span>
                <span>setting</span>
                <span>ellipsis</span>
              </footer>
            </article>
          </Card>
        </section>
      );
    },
  }),
};
