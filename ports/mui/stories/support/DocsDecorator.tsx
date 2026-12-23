import { computed, h } from 'vue';
import { CssBaseline, createTheme } from '../../src';
import { ThemeProvider } from './mui-support';
import './docs.css';

const docsFontFamily = '"Roboto", "Helvetica", "Arial", sans-serif';

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#007FFF' },
    background: { default: '#ffffff', paper: '#ffffff' },
  },
  typography: { fontFamily: docsFontFamily },
  shape: { borderRadius: 10 },
});

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#66B2FF' },
    background: { default: '#121212', paper: '#1e1e1e' },
  },
  typography: { fontFamily: docsFontFamily },
  shape: { borderRadius: 10 },
});

export const withMuiDocs = (story: any, context: any) => ({
  setup() {
    const mode = computed(() =>
      context?.globals?.muiColorMode === 'dark' ? 'dark' : 'light'
    );
    return () => {
      const currentMode = mode.value;
      const theme = currentMode === 'dark' ? darkTheme : lightTheme;
      const bg = context?.parameters?.muiDemo?.bg;
      const bgMode =
        bg === true
          ? 'grid'
          : bg === 'inline'
            ? 'inline'
            : bg === 'outlined'
              ? 'outlined'
              : 'plain';
      return (
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <div class="mui-docs-root" data-color-mode={currentMode}>
            <div class="mui-docs-demo" data-bg={bgMode}>
              <div class="mui-docs-demo-canvas">{h(story())}</div>
            </div>
          </div>
        </ThemeProvider>
      );
    };
  },
});
