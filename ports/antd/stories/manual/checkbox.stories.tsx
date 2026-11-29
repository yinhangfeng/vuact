// @ts-nocheck
import { h, ref } from 'vue';
import { Checkbox } from '../../src';

const meta = {
  title: 'Manual/Checkbox',
};

export default meta;

const plainOptions = ['Apple', 'Pear', 'Orange'];

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'checkbox-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'checkbox-story-marker' },
          'Checkbox manual coverage'
        ),
        h(Checkbox, { checked: true, children: '同意协议' }),
      ]),
  }),
};

export const ControlledBasic = {
  render: () => ({
    setup: () => {
      const checked = ref(false);

      return () =>
        h('section', { 'data-testid': 'checkbox-controlled-story' }, [
          h(Checkbox, {
            checked: checked.value,
            'onUpdate:checked': (value) => {
              checked.value = value;
            },
            children: 'Checkbox',
          }),
          h(
            'p',
            { 'data-testid': 'checkbox-controlled-state' },
            checked.value ? 'checked' : 'unchecked'
          ),
        ]);
    },
  }),
};

export const DisabledStates = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'checkbox-disabled-story' }, [
        h(Checkbox, {
          checked: false,
          disabled: true,
          children: 'disabled unchecked',
        }),
        h('br'),
        h(Checkbox, {
          indeterminate: true,
          disabled: true,
          children: 'disabled indeterminate',
        }),
        h('br'),
        h(Checkbox, {
          checked: true,
          disabled: true,
          children: 'disabled checked',
        }),
      ]),
  }),
};

export const CheckAllFruits = {
  render: () => ({
    setup: () => {
      const checkedList = ref(['Apple', 'Orange']);

      const setAll = (checked) => {
        checkedList.value = checked ? [...plainOptions] : [];
      };

      const toggleFruit = (fruit, checked) => {
        checkedList.value = checked
          ? Array.from(new Set([...checkedList.value, fruit]))
          : checkedList.value.filter((item) => item !== fruit);
      };

      return () => {
        const checkAll = checkedList.value.length === plainOptions.length;
        const indeterminate = checkedList.value.length > 0 && !checkAll;

        return h('section', { 'data-testid': 'checkbox-check-all-story' }, [
          h(Checkbox, {
            checked: checkAll,
            indeterminate,
            'onUpdate:checked': setAll,
            children: 'Check all',
          }),
          h('hr'),
          h(
            'div',
            { style: { display: 'flex', gap: '12px' } },
            plainOptions.map((fruit) =>
              h(Checkbox, {
                key: fruit,
                checked: checkedList.value.includes(fruit),
                'onUpdate:checked': (checked) => toggleFruit(fruit, checked),
                children: fruit,
              })
            )
          ),
          h(
            'p',
            { 'data-testid': 'checkbox-selected-list' },
            checkedList.value.join(', ')
          ),
        ]);
      };
    },
  }),
};
