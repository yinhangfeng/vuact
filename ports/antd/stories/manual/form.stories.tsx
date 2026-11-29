// @ts-nocheck
import { h, ref } from 'vue';
import { Button, Checkbox, Form, Input } from '../../src';

const meta = {
  title: 'Manual/Form',
};

export default meta;

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'form-manual-story' }, [
        h('p', { 'data-testid': 'form-story-marker' }, 'Form manual coverage'),
        h(Form, { layout: 'vertical', children: '表单容器' }),
      ]),
  }),
};

export const LoginForm = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'form-login-story' }, [
        h('p', { 'data-testid': 'form-login-marker' }, 'Form login demo'),
        h(Form, {
          name: 'basic',
          style: { maxWidth: '600px' },
          autoComplete: 'off',
          children: h(
            'div',
            {
              style: {
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              },
            },
            [
              h('label', { for: 'login-username' }, 'Username'),
              h(Input, {
                id: 'login-username',
                placeholder: 'Username',
              }),
              h('label', { for: 'login-password' }, 'Password'),
              h(Input, {
                id: 'login-password',
                type: 'password',
                placeholder: 'Password',
              }),
              h(Checkbox, { checked: true, children: 'Remember me' }),
              h(Button, { type: 'primary', children: 'Submit' }),
            ]
          ),
        }),
      ]),
  }),
};

export const LayoutVariants = {
  render: () => ({
    setup: () => {
      const layout = ref('horizontal');

      return () =>
        h('section', { 'data-testid': 'form-layout-story' }, [
          h(
            'div',
            { style: { display: 'flex', gap: '8px', marginBottom: '12px' } },
            ['Horizontal', 'Vertical', 'Inline'].map((label) =>
              h(
                'button',
                {
                  key: label,
                  type: 'button',
                  onClick: () => {
                    layout.value = label.toLowerCase();
                  },
                },
                label
              )
            )
          ),
          h('p', { 'data-testid': 'form-layout-state' }, layout.value),
          h(Form, {
            layout: layout.value,
            style: { maxWidth: layout.value === 'inline' ? 'none' : '600px' },
            children: h(
              'div',
              {
                style: {
                  display: layout.value === 'inline' ? 'flex' : 'flex',
                  flexDirection: layout.value === 'vertical' ? 'column' : 'row',
                  flexWrap: 'wrap',
                  gap: '12px',
                  alignItems:
                    layout.value === 'vertical' ? 'stretch' : 'center',
                },
              },
              [
                h('div', [
                  h('label', { for: 'layout-field-a' }, 'Field A'),
                  h(Input, {
                    id: 'layout-field-a',
                    placeholder: 'input placeholder',
                  }),
                ]),
                h('div', [
                  h('label', { for: 'layout-field-b' }, 'Field B'),
                  h(Input, {
                    id: 'layout-field-b',
                    placeholder: 'input placeholder',
                  }),
                ]),
                h(Button, { type: 'primary', children: 'Submit' }),
              ]
            ),
          }),
        ]);
    },
  }),
};
