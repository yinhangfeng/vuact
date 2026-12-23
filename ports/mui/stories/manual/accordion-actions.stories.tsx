import type { Meta, StoryObj } from '@storybook/vue3-vite';
import {
  Accordion,
  AccordionSummary,
  AccordionActions,
  Button,
} from '../../src';

const meta: Meta = {
  title: 'Manual/AccordionActions',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-accordion-actions-story">
        <Accordion>
          <AccordionSummary>Summary</AccordionSummary>
          <AccordionActions>
            <Button>Cancel</Button>
            <Button>OK</Button>
          </AccordionActions>
        </Accordion>
      </section>
    ),
  }),
};
