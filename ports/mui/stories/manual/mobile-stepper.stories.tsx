import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { MobileStepper, Button } from '../../src';

const meta: Meta = {
  title: 'Manual/MobileStepper',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-mobile-stepper-story">
        <MobileStepper
          steps={3}
          activeStep={1}
          position="static"
          backButton={vNodeToElement(<Button size="small">Back</Button>)}
          nextButton={vNodeToElement(<Button size="small">Next</Button>)}
        />
      </section>
    ),
  }),
};
