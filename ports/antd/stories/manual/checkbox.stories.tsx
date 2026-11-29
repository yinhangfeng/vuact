import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Checkbox } from '../../src';

const meta: Meta = {
  title: 'Manual/Checkbox',
};

export default meta;

type Story = StoryObj;

const plainOptions = ['Apple', 'Pear', 'Orange'];

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="checkbox-manual-story">
        <p data-testid="checkbox-story-marker">Checkbox manual coverage</p>
        <Checkbox checked>同意协议</Checkbox>
      </section>
    ),
  }),
};

export const ControlledBasic: Story = {
  render: () => ({
    setup: () => {
      const checked = ref(false);

      return () => (
        <section data-testid="checkbox-controlled-story">
          <Checkbox
            checked={checked.value}
            onUpdate:checked={(value: boolean) => {
              checked.value = value;
            }}
          >
            Checkbox
          </Checkbox>
          <p data-testid="checkbox-controlled-state">
            {checked.value ? 'checked' : 'unchecked'}
          </p>
        </section>
      );
    },
  }),
};

export const DisabledStates: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="checkbox-disabled-story">
        <Checkbox checked={false} disabled>
          disabled unchecked
        </Checkbox>
        <br />
        <Checkbox indeterminate disabled>
          disabled indeterminate
        </Checkbox>
        <br />
        <Checkbox checked disabled>
          disabled checked
        </Checkbox>
      </section>
    ),
  }),
};

export const CheckAllFruits: Story = {
  render: () => ({
    setup: () => {
      const checkedList = ref(['Apple', 'Orange']);

      const setAll = (checked: boolean) => {
        checkedList.value = checked ? [...plainOptions] : [];
      };

      const toggleFruit = (fruit: string, checked: boolean) => {
        checkedList.value = checked
          ? Array.from(new Set([...checkedList.value, fruit]))
          : checkedList.value.filter((item) => item !== fruit);
      };

      return () => {
        const checkAll = checkedList.value.length === plainOptions.length;
        const indeterminate = checkedList.value.length > 0 && !checkAll;

        return (
          <section data-testid="checkbox-check-all-story">
            <Checkbox
              checked={checkAll}
              indeterminate={indeterminate}
              onUpdate:checked={setAll}
            >
              Check all
            </Checkbox>
            <hr />
            <div style={{ display: 'flex', gap: '12px' }}>
              {plainOptions.map((fruit) => (
                <Checkbox
                  key={fruit}
                  checked={checkedList.value.includes(fruit)}
                  onUpdate:checked={(checked: boolean) =>
                    toggleFruit(fruit, checked)
                  }
                >
                  {fruit}
                </Checkbox>
              ))}
            </div>
            <p data-testid="checkbox-selected-list">
              {checkedList.value.join(', ')}
            </p>
          </section>
        );
      };
    },
  }),
};
