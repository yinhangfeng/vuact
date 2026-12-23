import type { Meta, StoryObj } from '@storybook/vue3-vite';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
} from '../../src';

const meta: Meta = {
  title: 'Manual/AccordionDetails',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-accordion-details-story">
        <Accordion defaultExpanded>
          <AccordionSummary>Summary</AccordionSummary>
          <AccordionDetails>
            <Typography>Details</Typography>
          </AccordionDetails>
        </Accordion>
      </section>
    ),
  }),
};
