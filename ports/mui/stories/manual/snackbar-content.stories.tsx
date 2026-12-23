import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { SnackbarContent, Button } from '../../src';

const meta: Meta = {
  title: 'Manual/SnackbarContent',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-snackbar-content-story">
        <SnackbarContent
          message="Snackbar content"
          action={vNodeToElement(
            <Button color="inherit" size="small">
              OK
            </Button>
          )}
        />
      </section>
    ),
  }),
};
