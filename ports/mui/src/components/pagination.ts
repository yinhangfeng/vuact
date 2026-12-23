// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Pagination as ReactPagination } from '@mui/material';

export const Pagination = r2v(ReactPagination, {
  vuePropsTransformConfig: {
    'onUpdate:page': {
      prop: 'onChange',
      transform:
        (update = Function.prototype) =>
        (_event = undefined, value = undefined) =>
          update(value),
    },
    page: 'page',
  },
});
