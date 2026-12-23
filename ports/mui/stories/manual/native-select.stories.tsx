import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { NativeSelect } from '../../src';

const meta: Meta = {
  title: 'Manual/NativeSelect',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-native-select-story">
        <NativeSelect defaultValue="1">
          <option value="1">One</option>
          <option value="2">Two</option>
        </NativeSelect>
      </section>
    ),
  }),
};
