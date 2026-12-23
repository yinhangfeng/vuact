import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { Autocomplete, TextField } from '../../src';

const meta: Meta = {
  title: 'Manual/Autocomplete',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-autocomplete-story">
        <Autocomplete
          options={['The Godfather', 'Pulp Fiction', 'Interstellar']}
          renderInput={(params: any) =>
            vNodeToElement(<TextField {...params} label="Movie" />)
          }
        />
      </section>
    ),
  }),
};
