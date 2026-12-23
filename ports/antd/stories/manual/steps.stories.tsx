import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Button, InputNumber, Steps } from '../../src';

const meta: Meta = {
  title: 'Manual/Steps',
};

export default meta;

type Story = StoryObj;

const baseItems = [
  { title: 'Finished', subTitle: undefined },
  { title: 'In Progress', subTitle: 'Left 00:00:08' },
  { title: 'Waiting', subTitle: undefined },
];

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="steps-basic-story"
        style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        <Steps current={1} items={baseItems} />
        <Steps current={1} items={baseItems} variant="outlined" />
        <Steps current={1} items={baseItems} size="small" />
        <Steps current={1} items={baseItems} size="small" variant="outlined" />
      </section>
    ),
  }),
};

const stepNextSteps = [
  { key: 'first', title: 'First', content: 'First-content' },
  { key: 'second', title: 'Second', content: 'Second-content' },
  { key: 'last', title: 'Last', content: 'Last-content' },
];

export const StepNext: Story = {
  render: () => ({
    setup: () => {
      const current = ref(0);
      const next = () => {
        if (current.value < stepNextSteps.length - 1) {
          current.value += 1;
        }
      };
      const prev = () => {
        if (current.value > 0) {
          current.value -= 1;
        }
      };

      return () => (
        <section
          data-testid="steps-step-next-story"
          style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
        >
          <p data-testid="steps-current">current: {current.value}</p>
          <Steps
            current={current.value}
            items={stepNextSteps.map((item) => ({
              key: item.key,
              title: item.title,
            }))}
          />
          <div
            style={{
              border: '1px dashed #d9d9d9',
              borderRadius: 8,
              color: '#999',
              padding: 16,
              textAlign: 'center',
            }}
          >
            {stepNextSteps[current.value].content}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {current.value > 0 && <Button onClick={prev}>Previous</Button>}
            {current.value < stepNextSteps.length - 1 && (
              <Button type="primary" onClick={next}>
                Next
              </Button>
            )}
            {current.value === stepNextSteps.length - 1 && (
              <Button type="primary">Done</Button>
            )}
          </div>
        </section>
      );
    },
  }),
};

const errorItems = [
  { title: 'Finished' },
  { title: 'In Process' },
  { title: 'Waiting' },
];

export const ErrorAndVertical: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="steps-error-vertical-story"
        style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}
      >
        <Steps current={1} status="error" items={errorItems} />
        <div style={{ display: 'flex', gap: '24px' }}>
          <div style={{ flex: 1 }}>
            <Steps orientation="vertical" current={1} items={errorItems} />
          </div>
          <div style={{ flex: 1 }}>
            <Steps
              orientation="vertical"
              current={1}
              items={errorItems}
              size="small"
            />
          </div>
        </div>
      </section>
    ),
  }),
};

// MaxCount 复刻 upstream demo/max-count.tsx
export const MaxCount: Story = {
  render: () => {
    const count = ref(7);
    const current = ref(3);
    const getMiddle = (value: number) => Math.floor((value - 1) / 2);
    return {
      setup: () => () => (
        <section data-testid="steps-max-count-story">
          <Steps
            current={current.value}
            maxCount={5}
            items={Array.from({ length: count.value }, (_, index) => ({
              title: `Step ${index + 1}`,
            }))}
          />
          <div
            style={{
              display: 'flex',
              gap: '8px',
              alignItems: 'center',
              marginTop: '16px',
            }}
          >
            <Button
              disabled={current.value <= 0}
              onClick={() => {
                current.value = Math.max(current.value - 1, 0);
              }}
            >
              Prev
            </Button>
            <InputNumber
              aria-label="Number of Steps"
              mode="spinner"
              min={3}
              max={7}
              modelValue={count.value}
              onUpdate:modelValue={(value?: number | null) => {
                if (value != null) {
                  count.value = value;
                  current.value = getMiddle(value);
                }
              }}
              style={{ width: '120px' }}
            />
            <Button
              disabled={current.value >= count.value - 1}
              onClick={() => {
                current.value = Math.min(current.value + 1, count.value - 1);
              }}
            >
              Next
            </Button>
          </div>
        </section>
      ),
    };
  },
};
