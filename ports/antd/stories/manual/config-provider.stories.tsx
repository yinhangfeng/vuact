import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { computed, ref } from 'vue';
import { Button, ConfigProvider, Input } from '../../src';

const meta: Meta = {
  title: 'Manual/ConfigProvider',
};

export default meta;

type Story = StoryObj;

// Size 复刻 upstream demo/size.tsx：通过 Radio.Group 切换 componentSize
export const Size: Story = {
  render: () => ({
    setup: () => {
      const componentSize = ref<'small' | 'middle' | 'large'>('small');

      return () => (
        <section data-testid="config-provider-size-story">
          <ConfigProvider componentSize={componentSize.value}>
            <div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {(['small', 'middle', 'large'] as const).map((size) => (
                  <button
                    class={`ant-radio-button-wrapper ${
                      componentSize.value === size
                        ? 'ant-radio-button-wrapper-checked'
                        : ''
                    }`}
                    type="button"
                    onClick={() => {
                      componentSize.value = size;
                    }}
                  >
                    {size === 'small'
                      ? 'Small'
                      : size === 'middle'
                        ? 'Middle'
                        : 'Large'}
                  </button>
                ))}
              </div>
              <div style={{ marginTop: 16 }}>
                <Input defaultValue="demo input" />
                <Button style={{ marginInlineStart: 8 }}>Inner Button</Button>
              </div>
            </div>
          </ConfigProvider>
        </section>
      );
    },
  }),
};

// Theme 复刻 upstream demo/theme.tsx 简化版：colorPrimary token + Button.colorPrimary
export const Theme: Story = {
  render: () => ({
    setup: () => {
      const colorPrimary = ref('#00B96B');
      const summary = computed(() => `colorPrimary: ${colorPrimary.value}`);

      return () => (
        <section data-testid="config-provider-theme-story">
          <p data-testid="config-provider-theme-state">{summary.value}</p>
          <ConfigProvider
            theme={{
              token: {
                colorPrimary: colorPrimary.value,
                borderRadius: 6,
              },
              components: {
                Button: { colorPrimary: colorPrimary.value },
              },
            }}
          >
            <div>
              <Input defaultValue="themed input" />
              <Button type="primary" style={{ marginInlineStart: 8 }}>
                Button
              </Button>
            </div>
          </ConfigProvider>
        </section>
      );
    },
  }),
};
