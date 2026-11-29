import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Popover, QRCode } from '../../src';

const meta: Meta = {
  title: 'Manual/QRCode',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const text = ref('https://ant.design/');

      return () => (
        <section
          data-testid="qrcode-basic-story"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <p data-testid="qrcode-value-state">{text.value}</p>
          <QRCode value={text.value || '-'} />
          <input
            placeholder="-"
            maxlength={60}
            value={text.value}
            onInput={(event) => {
              text.value = (event.target as HTMLInputElement).value;
            }}
          />
        </section>
      );
    },
  }),
};

export const CustomColors: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="qrcode-color-story"
        style={{ display: 'flex', gap: '16px', alignItems: 'center' }}
      >
        <div>
          <p>success color</p>
          <QRCode value="https://ant.design/" color="#52c41a" />
        </div>
        <div>
          <p>info layout</p>
          <QRCode
            value="https://ant.design/"
            color="#1677ff"
            bgColor="#f5f5f5"
          />
        </div>
      </section>
    ),
  }),
};

export const PopoverCard: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="qrcode-popover-story">
        <Popover
          getPopupContainer={(trigger: HTMLElement) =>
            trigger.parentElement ?? trigger
          }
        >
          {{
            content: () => (
              <QRCode value="https://ant.design" bordered={false} />
            ),
            default: () => <button type="button">Hover me</button>,
          }}
        </Popover>
      </section>
    ),
  }),
};
