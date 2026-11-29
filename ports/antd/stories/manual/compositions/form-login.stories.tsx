// 表单组合：Form + Input + InputNumber + Select + Checkbox + Radio + Button
// 覆盖 task 3.1 — 表单字段联动 + 受控提交。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { computed, ref } from 'vue';
import {
  Button,
  Checkbox,
  Form,
  Input,
  InputNumber,
  Radio,
  Select,
} from '../../../src';

const meta: Meta = {
  title: 'Manual/Compositions/FormLogin',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const submitted = ref<Record<string, unknown> | null>(null);
      const email = ref('demo@example.com');
      const age = ref(28);
      const role = ref('admin');
      const remember = ref(true);
      const gender = ref('male');
      const summary = computed(() =>
        submitted.value ? JSON.stringify(submitted.value) : 'pending'
      );

      const handleSubmit = (event: Event) => {
        event.preventDefault();
        submitted.value = {
          email: email.value,
          age: age.value,
          role: role.value,
          remember: remember.value,
          gender: gender.value,
        };
      };

      return () => (
        <section data-testid="form-login-composition">
          <p data-testid="form-login-state">submitted: {summary.value}</p>
          <Form layout="vertical">
            <form onSubmit={handleSubmit}>
              <label>
                Email
                <Input
                  modelValue={email.value}
                  onUpdate:modelValue={(value: string) => {
                    email.value = value;
                  }}
                  placeholder="Email"
                />
              </label>
              <label>
                Age
                <InputNumber
                  modelValue={age.value}
                  onUpdate:modelValue={(value: number) => {
                    age.value = value;
                  }}
                  min={0}
                  max={150}
                  style={{ width: '100%' }}
                />
              </label>
              <label>
                Role
                <Select
                  modelValue={role.value}
                  onUpdate:modelValue={(value: string) => {
                    role.value = value;
                  }}
                  options={[
                    { value: 'admin', label: 'Admin' },
                    { value: 'guest', label: 'Guest' },
                  ]}
                />
              </label>
              <div>
                <Radio
                  checked={gender.value === 'male'}
                  onUpdate:checked={(checked: boolean) => {
                    if (checked) gender.value = 'male';
                  }}
                >
                  Male
                </Radio>
                <Radio
                  checked={gender.value === 'female'}
                  onUpdate:checked={(checked: boolean) => {
                    if (checked) gender.value = 'female';
                  }}
                >
                  Female
                </Radio>
              </div>
              <Checkbox
                checked={remember.value}
                onUpdate:checked={(checked: boolean) => {
                  remember.value = checked;
                }}
              >
                Remember me
              </Checkbox>
              <Button type="primary" htmlType="submit">
                Submit
              </Button>
            </form>
          </Form>
        </section>
      );
    },
  }),
};
