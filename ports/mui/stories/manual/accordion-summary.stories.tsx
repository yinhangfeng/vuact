import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { Accordion, AccordionSummary, Typography } from '../../src';

const meta: Meta = {
  title: 'Manual/AccordionSummary',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-accordion-summary-story">
        <Accordion>
          <AccordionSummary expandIcon={vNodeToElement(<span>+</span>)}>
            <Typography>Summary</Typography>
          </AccordionSummary>
        </Accordion>
      </section>
    ),
  }),
};
