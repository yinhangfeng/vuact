import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Select, MenuItem, FormControl, InputLabel } from '../../src';

const meta: Meta = {
  title: 'Manual/Select',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => {
    const value = ref('1');
    return {
      setup: () => () => (
        <section data-testid="mui-select-story">
          <FormControl fullWidth>
            <InputLabel id="mui-select-label">Choice</InputLabel>
            <Select
              labelId="mui-select-label"
              label="Choice"
              modelValue={value.value}
              onUpdate:modelValue={(next: any) => {
                value.value = String(next);
              }}
            >
              <MenuItem value="1">One</MenuItem>
              <MenuItem value="2">Two</MenuItem>
              <MenuItem value="3">Three</MenuItem>
            </Select>
          </FormControl>
        </section>
      ),
    };
  },
};
