import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming/create';

const muiDocsTheme = create({
  base: 'light',
  brandTitle: 'Material UI',
  brandUrl: 'https://mui.com/material-ui/',
  brandTarget: '_blank',
  colorPrimary: '#007FFF',
  colorSecondary: '#007FFF',
  appBg: '#ffffff',
  appContentBg: '#ffffff',
  appBorderColor: 'rgba(0, 0, 0, 0.12)',
  appBorderRadius: 8,
  fontBase: '"Roboto", "Helvetica", "Arial", sans-serif',
  fontCode: '"Roboto Mono", "SFMono-Regular", Consolas, monospace',
  textColor: 'rgba(0, 0, 0, 0.87)',
  textInverseColor: '#ffffff',
  barTextColor: 'rgba(0, 0, 0, 0.6)',
  barSelectedColor: '#007FFF',
  barHoverColor: '#007FFF',
  inputBg: '#ffffff',
  inputBorder: 'rgba(0, 0, 0, 0.23)',
  inputTextColor: 'rgba(0, 0, 0, 0.87)',
  inputBorderRadius: 4,
});

addons.setConfig({ theme: muiDocsTheme });
