// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Carousel } from '../../src';

const meta = {
  title: 'Manual/Carousel',
};

export default meta;

const contentStyle = {
  margin: 0,
  height: '160px',
  color: '#fff',
  lineHeight: '160px',
  textAlign: 'center',
  background: '#364d79',
};

const slides = ['Slide 1', 'Slide 2', 'Slide 3', 'Slide 4'];

const slideChildren = () =>
  slides.map((label) =>
    createElement(
      'div',
      { key: label },
      createElement('h3', { style: contentStyle }, label)
    )
  );

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'carousel-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'carousel-story-marker' },
          'Carousel manual coverage'
        ),
        h(Carousel, { autoplay: false, children: slideChildren() }),
      ]),
  }),
};

export const NumberedSlides = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'carousel-slides-story' }, [
        h(Carousel, {
          afterChange: () => undefined,
          children: slideChildren(),
        }),
        h('p', 'Slide 1'),
        h('p', 'Slide 4'),
      ]),
  }),
};

export const AutoplaySlides = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'carousel-autoplay-story' }, [
        h('p', 'autoplay enabled'),
        h(Carousel, { autoplay: true, children: slideChildren() }),
      ]),
  }),
};

export const ArrowsAndPlacement = {
  render: () => ({
    setup: () => {
      const dotPlacement = ref('top');

      return () =>
        h('section', { 'data-testid': 'carousel-placement-story' }, [
          h(
            'div',
            { style: { display: 'flex', gap: '8px', marginBottom: '8px' } },
            ['Top', 'Bottom', 'Start', 'End'].map((label) =>
              h(
                'button',
                {
                  type: 'button',
                  onClick: () => {
                    dotPlacement.value = label.toLowerCase();
                  },
                },
                label
              )
            )
          ),
          h(
            'p',
            { 'data-testid': 'carousel-dot-placement' },
            `dotPlacement: ${dotPlacement.value}`
          ),
          h('p', 'arrows enabled'),
          h(Carousel, {
            arrows: true,
            infinite: false,
            dotPlacement: dotPlacement.value,
            children: slideChildren(),
          }),
        ]);
    },
  }),
};
