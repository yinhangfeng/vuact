import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Button, Checkbox, Form, Input } from '../../src';

const meta: Meta = {
  title: 'Manual/Form',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="form-manual-story">
        <p data-testid="form-story-marker">Form manual coverage</p>
        <Form layout="vertical">表单容器</Form>
      </section>
    ),
  }),
};

export const LoginForm: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="form-login-story">
        <p data-testid="form-login-marker">Form login demo</p>
        <Form name="basic" style={{ maxWidth: '600px' }} autoComplete="off">
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <label for="login-username">Username</label>
            <Input id="login-username" placeholder="Username" />
            <label for="login-password">Password</label>
            <Input id="login-password" type="password" placeholder="Password" />
            <Checkbox checked>Remember me</Checkbox>
            <Button type="primary">Submit</Button>
          </div>
        </Form>
      </section>
    ),
  }),
};

export const LayoutVariants: Story = {
  render: () => ({
    setup: () => {
      const layout = ref<'horizontal' | 'vertical' | 'inline'>('horizontal');
      const layoutByLabel = {
        Horizontal: 'horizontal',
        Vertical: 'vertical',
        Inline: 'inline',
      } as const;

      return () => (
        <section data-testid="form-layout-story">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            {(Object.keys(layoutByLabel) as (keyof typeof layoutByLabel)[]).map(
              (label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    layout.value = layoutByLabel[label];
                  }}
                >
                  {label}
                </button>
              )
            )}
          </div>
          <p data-testid="form-layout-state">{layout.value}</p>
          <Form
            layout={layout.value}
            style={{ maxWidth: layout.value === 'inline' ? 'none' : '600px' }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: layout.value === 'vertical' ? 'column' : 'row',
                flexWrap: 'wrap',
                gap: '12px',
                alignItems: layout.value === 'vertical' ? 'stretch' : 'center',
              }}
            >
              <div>
                <label for="layout-field-a">Field A</label>
                <Input id="layout-field-a" placeholder="input placeholder" />
              </div>
              <div>
                <label for="layout-field-b">Field B</label>
                <Input id="layout-field-b" placeholder="input placeholder" />
              </div>
              <Button type="primary">Submit</Button>
            </div>
          </Form>
        </section>
      );
    },
  }),
};
