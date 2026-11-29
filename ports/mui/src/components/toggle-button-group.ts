// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { ToggleButtonGroup as ReactToggleButtonGroup } from '@mui/material';

export const ToggleButtonGroup: DefineComponent<any, any> = r2v(
  ReactToggleButtonGroup,
  {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: (update) => (_event, value) => update?.(value),
      },
    },
  }
);
