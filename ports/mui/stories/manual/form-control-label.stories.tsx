import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { FormControlLabel, Checkbox } from '../../src';

const meta: Meta = {
  title: 'Manual/FormControlLabel',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-form-control-label-story">
        <FormControlLabel
          control={vNodeToElement(<Checkbox defaultChecked />)}
          label="Remember me"
        />
      </section>
    ),
  }),
};
