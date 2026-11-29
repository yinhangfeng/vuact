// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Pagination as ReactPagination } from '@mui/material';

export const Pagination: DefineComponent<any, any> = r2v(ReactPagination, {
  vuePropsTransformConfig: {
    'onUpdate:page': {
      prop: 'onChange',
      transform: (update) => (_event, value) => update?.(value),
    },
    page: 'page',
  },
});
