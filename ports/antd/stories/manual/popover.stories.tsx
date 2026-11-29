import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Popover } from '../../src';

const meta: Meta = {
  title: 'Manual/Popover',
};

export default meta;

type Story = StoryObj;

const content = 'Content';

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="popover-basic-story">
        <Popover
          title="Title"
          content={content}
          getPopupContainer={(trigger: HTMLElement) =>
            trigger.parentElement ?? trigger
          }
        >
          <button type="button">Hover me</button>
        </Popover>
      </section>
    ),
  }),
};

export const ArrowControls: Story = {
  render: () => ({
    setup: () => {
      const arrow = ref('Show');

      const mergedArrow = () => {
        if (arrow.value === 'Hide') {
          return false;
        }

        if (arrow.value === 'Center') {
          return { pointAtCenter: true };
        }

        return true;
      };

      const placementButton = (
        label: string,
        placement:
          | 'topLeft'
          | 'top'
          | 'topRight'
          | 'left'
          | 'right'
          | 'bottom'
          | 'bottomLeft'
          | 'bottomRight'
      ) => (
        <Popover
          placement={placement}
          title="Title"
          content={content}
          arrow={mergedArrow()}
          open
          getPopupContainer={(trigger: HTMLElement) =>
            trigger.parentElement ?? trigger
          }
        >
          <button type="button">{label}</button>
        </Popover>
      );

      return () => (
        <section data-testid="popover-arrow-story">
          <p data-testid="popover-arrow-state">{arrow.value}</p>
          <div
            style={{
              position: 'relative',
              zIndex: 2000,
              display: 'flex',
              gap: '8px',
              marginBottom: '16px',
            }}
          >
            <button
              type="button"
              onClick={() => {
                arrow.value = 'Show';
              }}
            >
              Show
            </button>
            <button
              type="button"
              onClick={() => {
                arrow.value = 'Hide';
              }}
            >
              Hide
            </button>
            <button
              type="button"
              onClick={() => {
                arrow.value = 'Center';
              }}
            >
              Center
            </button>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {placementButton('TL', 'topLeft')}
            {placementButton('Top', 'top')}
            {placementButton('TR', 'topRight')}
            {placementButton('Left', 'left')}
            {placementButton('Right', 'right')}
            {placementButton('Bottom', 'bottom')}
            {placementButton('BL', 'bottomLeft')}
            {placementButton('BR', 'bottomRight')}
          </div>
        </section>
      );
    },
  }),
};

export const PlacementGrid: Story = {
  render: () => ({
    setup: () => {
      const placements = [
        'topLeft',
        'top',
        'topRight',
        'leftTop',
        'left',
        'leftBottom',
        'rightTop',
        'right',
        'rightBottom',
        'bottomLeft',
        'bottom',
        'bottomRight',
      ] as const;

      return () => (
        <section
          data-testid="popover-placement-story"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(120px, 1fr))',
            gap: '12px',
          }}
        >
          {placements.map((placement) => (
            <div key={placement}>
              <p>{placement}</p>
              <Popover
                placement={placement}
                content={placement}
                autoAdjustOverflow={false}
                arrow={{ pointAtCenter: true }}
                forceRender
                open
                getPopupContainer={(trigger: HTMLElement) =>
                  trigger.parentElement ?? trigger
                }
              >
                <span
                  style={{
                    display: 'inline-block',
                    width: '40px',
                    height: '40px',
                    background: '#1677ff',
                  }}
                />
              </Popover>
            </div>
          ))}
        </section>
      );
    },
  }),
};
