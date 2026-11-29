// @ts-nocheck
import { h, ref, computed } from 'vue';
import { Transfer } from '../../src';

const meta = {
  title: 'Manual/Transfer',
};

export default meta;

const buildMockData = () =>
  Array.from({ length: 20 }).map((_, i) => ({
    key: i.toString(),
    title: `content${i + 1}`,
    description: `description of content${i + 1}`,
  }));

export const Basic = {
  render: () => ({
    setup: () => {
      const dataSource = buildMockData();
      const initialTargetKeys = dataSource
        .filter((item) => Number(item.key) > 10)
        .map((item) => item.key);
      const targetKeys = ref(initialTargetKeys);
      const selectedKeys = ref([]);

      return () =>
        h('section', { 'data-testid': 'transfer-basic-story' }, [
          h(Transfer, {
            dataSource,
            titles: ['Source', 'Target'],
            targetKeys: targetKeys.value,
            selectedKeys: selectedKeys.value,
            onChange: (next) => {
              targetKeys.value = next;
            },
            onSelectChange: (sourceSel, targetSel) => {
              selectedKeys.value = [...sourceSel, ...targetSel];
            },
            render: (item) => item.title,
          }),
        ]);
    },
  }),
};

export const Advanced = {
  render: () => ({
    setup: () => {
      const dataSource = buildMockData();
      const targetKeys = ref(
        dataSource
          .filter((item) => Number(item.key) % 2 === 0)
          .map((item) => item.key)
      );

      const renderFooter = (_, info) => {
        const isLeft = info?.direction === 'left';
        return h(
          'button',
          {
            type: 'button',
            class: 'ant-btn ant-btn-sm',
            style: {
              display: 'flex',
              margin: '8px',
              [isLeft ? 'marginInlineEnd' : 'marginInlineStart']: 'auto',
            },
          },
          isLeft ? 'Left button reload' : 'Right button reload'
        );
      };

      return () =>
        h('section', { 'data-testid': 'transfer-advanced-story' }, [
          h(Transfer, {
            dataSource,
            showSearch: true,
            styles: {
              section: { width: 250, height: 300 },
            },
            actions: ['to right', 'to left'],
            targetKeys: targetKeys.value,
            onChange: (next) => {
              targetKeys.value = next;
            },
            render: (item) => `${item.title}-${item.description}`,
            footer: renderFooter,
          }),
        ]);
    },
  }),
};

export const ControlledKeys = {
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

      return () =>
        h(
          'section',
          {
            'data-testid': 'transfer-controlled-keys-story',
            style: { display: 'flex', flexDirection: 'column', gap: '12px' },
          },
          [
            h('p', { 'data-testid': 'transfer-target-keys' }, summary.value),
            h(Transfer, {
              dataSource,
              targetKeys: targetKeys.value,
              onChange: (next) => {
                targetKeys.value = next;
              },
              render: (item) => item.title,
            }),
          ]
        );
    },
  }),
};
