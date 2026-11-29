import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Result } from '../../src';

const meta: Meta = {
  title: 'Manual/Result',
};

export default meta;

type Story = StoryObj;

const extraSlot = () => <button type="button">Back Home</button>;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="result-basic-story">
        <Result
          status="403"
          title="403"
          subTitle="Sorry, you are not authorized to access this page."
          v-slots={{ extra: extraSlot }}
        />
      </section>
    ),
  }),
};

export const NotFound: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="result-not-found-story">
        <Result
          status="404"
          title="404"
          subTitle="Sorry, the page you visited does not exist."
          v-slots={{ extra: extraSlot }}
        />
      </section>
    ),
  }),
};

export const ServerError: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="result-server-error-story">
        <Result
          status="500"
          title="500"
          subTitle="Sorry, something went wrong."
          v-slots={{ extra: extraSlot }}
        />
      </section>
    ),
  }),
};
