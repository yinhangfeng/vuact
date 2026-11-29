// @ts-nocheck
// 表单组合：Form + Input + InputNumber + Select + Checkbox + Radio + Button
// 覆盖 task 3.1 — 表单字段联动 + 受控提交。
import { createElement, Fragment } from 'react';
import {
  Button as ReactButton,
  Checkbox as ReactCheckbox,
  Form as ReactForm,
  Input as ReactInput,
  InputNumber as ReactInputNumber,
  Radio as ReactRadio,
  Select as ReactSelect,
} from 'antd';
import { h, ref, computed } from 'vue';
import { Form } from '../../../src';

const meta = {
  title: 'Manual/Compositions/FormLogin',
};

export default meta;

export const Basic = {
  render: () => ({
    setup: () => {
      const submitted = ref(null);
      const summary = computed(() =>
        submitted.value ? JSON.stringify(submitted.value) : 'pending'
      );

      const handleFinish = (values) => {
        submitted.value = values;
      };

      return () =>
        h('section', { 'data-testid': 'form-login-composition' }, [
          h(
            'p',
            { 'data-testid': 'form-login-state' },
            `submitted: ${summary.value}`
          ),
          h(Form, {
            layout: 'vertical',
            initialValues: {
              email: 'demo@example.com',
              age: 28,
              role: 'admin',
              remember: true,
              gender: 'male',
            },
            onFinish: handleFinish,
            children: createElement(
              Fragment,
              null,
              createElement(
                ReactForm.Item,
                {
                  name: 'email',
                  label: 'Email',
                  rules: [{ required: true, message: 'Email required' }],
                  key: 'email',
                },
                createElement(ReactInput, { placeholder: 'Email' })
              ),
              createElement(
                ReactForm.Item,
                { name: 'age', label: 'Age', key: 'age' },
                createElement(ReactInputNumber, {
                  min: 0,
                  max: 150,
                  style: { width: '100%' },
                })
              ),
              createElement(
                ReactForm.Item,
                { name: 'role', label: 'Role', key: 'role' },
                createElement(ReactSelect, {
                  options: [
                    { value: 'admin', label: 'Admin' },
                    { value: 'guest', label: 'Guest' },
                  ],
                })
              ),
              createElement(
                ReactForm.Item,
                {
                  name: 'gender',
                  label: 'Gender',
                  key: 'gender',
                },
                createElement(
                  ReactRadio.Group,
                  null,
                  createElement(
                    ReactRadio,
                    { value: 'male', key: 'm' },
                    'Male'
                  ),
                  createElement(
                    ReactRadio,
                    { value: 'female', key: 'f' },
                    'Female'
                  )
                )
              ),
              createElement(
                ReactForm.Item,
                {
                  name: 'remember',
                  valuePropName: 'checked',
                  key: 'remember',
                },
                createElement(ReactCheckbox, null, 'Remember me')
              ),
              createElement(
                ReactForm.Item,
                { key: 'submit' },
                createElement(
                  ReactButton,
                  { type: 'primary', htmlType: 'submit' },
                  'Submit'
                )
              )
            ),
          }),
        ]);
    },
  }),
};
