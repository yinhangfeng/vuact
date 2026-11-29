export default {
  entries: {
    '.': {
      kind: 'mixed',
      exports: [
        { name: 'Button', type: 'value', handling: 'r2v' },
        {
          name: 'default',
          as: 'DefaultButton',
          type: 'default',
          handling: 'r2v',
        },
        { name: 'ButtonProps', type: 'type', handling: 'reexport' },
        { name: 'Upload', type: 'value', handling: 'r2v' },
        { name: 'UploadProps', type: 'type', handling: 'reexport' },
        {
          name: 'useTheme',
          type: 'value',
          handling: 'reexport',
          as: 'usePortTheme',
        },
        {
          name: 'default',
          type: 'default',
          handling: 'reexport',
          as: 'DefaultTheme',
        },
        {
          name: 'Theme',
          type: 'namespace',
          handling: 'reexport',
          as: 'ThemeNamespace',
        },
        { name: 'message', type: 'value', handling: 'imperative' },
        { name: 'version', type: 'value', handling: 'reexport' },
      ],
    },
    './icons/close': {
      kind: 'reexport',
      exports: [{ name: 'closeIcon', type: 'value', handling: 'reexport' }],
    },
    './sub': {
      kind: 'reexport',
      exports: [
        { name: 'subConstant', type: 'value', handling: 'reexport' },
        { name: 'SubOptions', type: 'type', handling: 'reexport' },
      ],
    },
    './style.css': {
      kind: 'asset',
      reason: '样式资源入口由样式策略单独处理',
    },
    './unsupported': {
      kind: 'unsupported-temporary',
      reason: 'server only API 暂不进入浏览器端 port',
      unsupported: {
        kind: 'temporary',
        reason: '需要后续定义 server-only API 的 Vue 侧暴露方式',
        issue: 'TODO(vuact-port-fixture)',
        since: '0.0.0',
      },
    },
  },
};
