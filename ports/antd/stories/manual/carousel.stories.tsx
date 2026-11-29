import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Carousel } from '../../src';

const meta: Meta = {
  title: 'Manual/Carousel',
};

export default meta;

type Story = StoryObj;

const contentStyle = {
  margin: 0,
  height: '160px',
  color: '#fff',
  lineHeight: '160px',
  textAlign: 'center',
  background: '#364d79',
} as const;

const slides = ['Slide 1', 'Slide 2', 'Slide 3', 'Slide 4'];

const slideChildren = () =>
  slides.map((label) => (
    <div key={label}>
      <h3 style={contentStyle}>{label}</h3>
    </div>
  ));

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="carousel-manual-story">
        <p data-testid="carousel-story-marker">Carousel manual coverage</p>
        <Carousel autoplay={false}>{slideChildren()}</Carousel>
      </section>
    ),
  }),
};

export const NumberedSlides: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="carousel-slides-story">
        <Carousel afterChange={() => undefined}>{slideChildren()}</Carousel>
        <p>Slide 1</p>
        <p>Slide 4</p>
      </section>
    ),
  }),
};

export const AutoplaySlides: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="carousel-autoplay-story">
        <p>autoplay enabled</p>
        <Carousel autoplay>{slideChildren()}</Carousel>
      </section>
    ),
  }),
};

export const ArrowsAndPlacement: Story = {
  render: () => ({
    setup: () => {
      const dotPlacement = ref<'top' | 'bottom' | 'start' | 'end'>('top');
      const placementByLabel = {
        Top: 'top',
        Bottom: 'bottom',
        Start: 'start',
        End: 'end',
      } as const;

      return () => (
        <section data-testid="carousel-placement-story">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            {(
              Object.keys(placementByLabel) as (keyof typeof placementByLabel)[]
            ).map((label) => (
              <button
                type="button"
                onClick={() => {
                  dotPlacement.value = placementByLabel[label];
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <p data-testid="carousel-dot-placement">
            dotPlacement: {dotPlacement.value}
          </p>
          <p>arrows enabled</p>
          <Carousel arrows infinite={false} dotPlacement={dotPlacement.value}>
            {slideChildren()}
          </Carousel>
        </section>
      );
    },
  }),
};
