import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { RadioGroup, FormControlLabel, Radio } from '../../src';

const meta: Meta = {
  title: 'Manual/RadioGroup',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-radio-group-story">
        <RadioGroup defaultValue="a">
          <FormControlLabel
            value="a"
            control={vNodeToElement(<Radio />)}
            label="Option A"
          />
          <FormControlLabel
            value="b"
            control={vNodeToElement(<Radio />)}
            label="Option B"
          />
        </RadioGroup>
      </section>
    ),
  }),
};
