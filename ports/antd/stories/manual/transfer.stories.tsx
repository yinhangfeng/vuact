import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { computed, ref } from 'vue';
import { Transfer } from '../../src';

const meta: Meta = {
  title: 'Manual/Transfer',
};

export default meta;

type Story = StoryObj;

const buildMockData = () =>
  Array.from({ length: 20 }).map((_, i) => ({
    key: i.toString(),
    title: `content${i + 1}`,
    description: `description of content${i + 1}`,
  }));

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const dataSource = buildMockData();
      const initialTargetKeys = dataSource
        .filter((item) => Number(item.key) > 10)
        .map((item) => item.key);
      const targetKeys = ref(initialTargetKeys);
      const selectedKeys = ref<string[]>([]);

      return () => (
        <section data-testid="transfer-basic-story">
          <Transfer
            dataSource={dataSource}
            titles={['Source', 'Target']}
            targetKeys={targetKeys.value}
            selectedKeys={selectedKeys.value}
            onChange={(next: any) => {
              targetKeys.value = next.map(String);
            }}
            onSelectChange={(sourceSel: any, targetSel: any) => {
              selectedKeys.value = [...sourceSel, ...targetSel].map(String);
            }}
            render={(item: { title?: string }) => item.title ?? ''}
          />
        </section>
      );
    },
  }),
};

export const Advanced: Story = {
  render: () => ({
    setup: () => {
      const dataSource = buildMockData();
      const targetKeys = ref(
        dataSource
          .filter((item) => Number(item.key) % 2 === 0)
          .map((item) => item.key)
      );

      const renderFooter = (
        _props: any,
        info?: { direction: 'left' | 'right' }
      ) => {
        const isLeft = info?.direction === 'left';

        return vNodeToElement(
          <button
            type="button"
            class="ant-btn ant-btn-sm"
            style={{
              display: 'flex',
              margin: '8px',
              [isLeft ? 'marginInlineEnd' : 'marginInlineStart']: 'auto',
            }}
          >
            {isLeft ? 'Left button reload' : 'Right button reload'}
          </button>
        );
      };

      return () => (
        <section data-testid="transfer-advanced-story">
          <Transfer
            dataSource={dataSource}
            showSearch
            styles={{
              section: { width: 250, height: 300 },
            }}
            actions={['to right', 'to left']}
            targetKeys={targetKeys.value}
            onChange={(next: any) => {
              targetKeys.value = next.map(String);
            }}
            render={(item: { title?: string; description?: string }) =>
              `${item.title ?? ''}-${item.description ?? ''}`
            }
            footer={renderFooter}
          />
        </section>
      );
    },
  }),
};

export const ControlledKeys: Story = {
  render: () => ({
    setup: () => {
      const dataSource = buildMockData();
      const targetKeys = ref(
        dataSource
          .filter((item) => Number(item.key) > 10)
          .map((item) => item.key)
      );
      const summary = computed(
        () => `targetKeys: ${targetKeys.value.join(',')}`
      );

      return () => (
        <section
          data-testid="transfer-controlled-keys-story"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <p data-testid="transfer-target-keys">{summary.value}</p>
          <Transfer
            dataSource={dataSource}
            targetKeys={targetKeys.value}
            onChange={(next: any) => {
              targetKeys.value = next.map(String);
            }}
            render={(item: { title?: string }) => item.title ?? ''}
          />
        </section>
      );
    },
  }),
};
