import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Affix } from '../../src';

const meta: Meta = {
  title: 'Manual/Affix',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="affix-manual-story">
        <p data-testid="affix-story-marker">Affix manual coverage</p>
        <Affix offsetTop={8}>
          <button type="button" class="ant-btn ant-btn-primary">
            固定操作入口
          </button>
        </Affix>
      </section>
    ),
  }),
};

export const OffsetControls: Story = {
  render: () => ({
    setup: () => {
      const top = ref(100);
      const bottom = ref(100);

      return () => (
        <section data-testid="affix-offset-story">
          <p data-testid="affix-top-offset">top offset: {top.value}</p>
          <button
            data-testid="affix-increase-top"
            type="button"
            onClick={() => {
              top.value += 10;
            }}
          >
            Increase top offset
          </button>
          <Affix offsetTop={top.value}>
            <button class="ant-btn ant-btn-primary" type="button">
              Affix top
            </button>
          </Affix>
          <br />
          <button
            data-testid="affix-increase-bottom"
            type="button"
            onClick={() => {
              bottom.value += 10;
            }}
          >
            Increase bottom offset
          </button>
          <Affix offsetBottom={bottom.value}>
            <button class="ant-btn ant-btn-primary" type="button">
              Affix bottom
            </button>
          </Affix>
          <p data-testid="affix-bottom-offset">bottom offset: {bottom.value}</p>
        </section>
      );
    },
  }),
};

export const OnChangeStatus: Story = {
  render: () => ({
    setup: () => {
      const state = ref('waiting');

      return () => (
        <section data-testid="affix-on-change-story">
          <Affix
            offsetTop={120}
            onChange={(affixed: boolean | undefined) => {
              state.value = affixed ? 'affixed' : 'released';
            }}
          >
            <button class="ant-btn" type="button">
              120px to affix top
            </button>
          </Affix>
          <p data-testid="affix-change-state">state: {state.value}</p>
        </section>
      );
    },
  }),
};
