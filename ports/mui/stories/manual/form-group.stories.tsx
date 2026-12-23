import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { FormGroup, FormControlLabel, Checkbox } from '../../src';

const meta: Meta = {
  title: 'Manual/FormGroup',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-form-group-story">
        <FormGroup>
          <FormControlLabel
            control={vNodeToElement(<Checkbox defaultChecked />)}
            label="A"
          />
          <FormControlLabel control={vNodeToElement(<Checkbox />)} label="B" />
        </FormGroup>
      </section>
    ),
  }),
};
