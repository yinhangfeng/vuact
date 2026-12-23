import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
} from '../../src';

const meta: Meta = {
  title: 'Manual/Accordion',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-accordion-story">
        <Accordion>
          <AccordionSummary expandIcon={vNodeToElement(<span>+</span>)}>
            <Typography>Panel</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>Details content</Typography>
          </AccordionDetails>
        </Accordion>
      </section>
    ),
  }),
};
