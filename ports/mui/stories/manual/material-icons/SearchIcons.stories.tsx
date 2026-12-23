// @ts-nocheck -- 使用本地 MUI 图标目录（156 个 SvgIcon Vue 组件）实现官方 SearchIcons demo 的搜索/预览/复制交互。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { h } from 'vue';
import { r2v } from 'vuact';
import copy from 'clipboard-copy';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  InputBase,
  Paper,
  Radio,
  RadioGroup,
  Tooltip,
  Typography,
} from '../../../src';
import { SearchIcon } from '../../support/mui-icons';
import * as MuiIcons from '../../support/mui-icons';
import { synonyms } from '../../support/data/synonyms';

const iconList = Object.entries(MuiIcons)
  .filter(([key]) => key.endsWith('Icon'))
  .map(([key, Component]) => {
    const importName = key.replace(/Icon$/, '');
    return {
      importName,
      name: importName,
      Component,
      searchable: `${importName} ${synonyms[importName] || ''}`.toLowerCase(),
    };
  })
  .sort((a, b) => a.importName.localeCompare(b.importName));

const themes = ['Filled', 'Outlined', 'Rounded', 'Two tone', 'Sharp'];

const Demo = r2v(
  function SearchIcons() {
    const [query, setQuery] = React.useState('');
    const [theme, setTheme] = React.useState('Filled');
    const [selectedIcon, setSelectedIcon] = React.useState(null);
    const [copied, setCopied] = React.useState(false);

    const icons = React.useMemo(() => {
      const q = query.trim().toLowerCase();
      if (!q) return iconList;
      return iconList.filter((icon) => icon.searchable.includes(q));
    }, [query]);

    const selected = selectedIcon
      ? iconList.find((i) => i.importName === selectedIcon)
      : null;
    const code = selected
      ? `import ${selected.importName}Icon from '@mui/icons-material/${selected.importName}';`
      : '';

    const handleCopy = async (text) => {
      try {
        await copy(text);
      } catch {
        // clipboard API may be unavailable in some iframe sandboxes
      }
      setCopied(true);
    };

    return (
      <Grid container sx={{ minHeight: 500, width: '100%' }}>
        <Grid size={{ xs: 12, sm: 4, md: 3 }}>
          <Box
            component="form"
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              p: 1,
              pb: 2,
            }}
          >
            <Typography sx={{ mb: 1, fontWeight: 600 }}>Theme</Typography>
            <RadioGroup
              value={theme}
              onChange={(event) => setTheme(event.target.value)}
              sx={{ ml: 0.5 }}
            >
              {themes.map((currentTheme) => (
                <FormControlLabel
                  key={currentTheme}
                  value={currentTheme}
                  control={<Radio size="small" />}
                  label={currentTheme}
                />
              ))}
            </RadioGroup>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
              Local port catalog: {iconList.length} filled icons
            </Typography>
          </Box>
        </Grid>
        <Grid size={{ xs: 12, sm: 8, md: 9 }}>
          <Paper
            sx={{
              position: 'sticky',
              top: 80,
              display: 'flex',
              alignItems: 'center',
              mb: 2,
              width: '100%',
              borderRadius: '12px',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'none',
              p: '2px 4px',
            }}
          >
            <IconButton sx={{ padding: '10px' }} aria-label="search">
              <SearchIcon />
            </IconButton>
            <InputBase
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search icons…"
              sx={{ flex: 1 }}
              inputProps={{ 'aria-label': 'search icons' }}
              startAdornment={null}
              endAdornment={null}
            />
          </Paper>
          <Typography sx={{ mb: 1 }}>
            {`${new Intl.NumberFormat('en-US').format(icons.length)} matching results`}
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {icons.map((icon) => (
              <Box
                key={icon.importName}
                sx={{
                  display: 'inline-flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  color: 'text.secondary',
                  m: '0 4px',
                  width: 75,
                }}
              >
                <Tooltip title={icon.importName}>
                  <Box
                    sx={{
                      p: 1,
                      m: '4px 0',
                      borderRadius: '12px',
                      border: '1px solid transparent',
                      color: 'text.primary',
                      cursor: 'pointer',
                      '&:hover': {
                        bgcolor: 'background.default',
                        borderColor: 'primary.light',
                      },
                    }}
                    onClick={() => setSelectedIcon(icon.importName)}
                  >
                    {h(icon.Component, {
                      className: 'svg-icon',
                      style: {
                        width: 35,
                        height: 35,
                        fontSize: 35,
                        boxSizing: 'content-box',
                      },
                    })}
                  </Box>
                </Tooltip>
                <Box
                  component="div"
                  sx={{
                    fontSize: '.6rem',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    textAlign: 'center',
                    width: 75,
                  }}
                >
                  {icon.importName}
                </Box>
              </Box>
            ))}
          </Box>
        </Grid>
        <Dialog
          fullWidth
          maxWidth="sm"
          open={Boolean(selected)}
          onClose={() => {
            setSelectedIcon(null);
            setCopied(false);
          }}
          sx={{
            '& .MuiDialog-paper': {
              borderRadius: 2.5,
              backgroundImage: 'none',
            },
          }}
        >
          {selected ? (
            <>
              <DialogTitle>
                <Typography
                  component="span"
                  variant="inherit"
                  sx={{ cursor: 'pointer' }}
                  onClick={() => handleCopy(selected.importName)}
                >
                  {selected.importName}
                </Typography>
              </DialogTitle>
              <Box sx={{ px: 3 }}>
                <Box
                  component="pre"
                  onClick={() => handleCopy(code)}
                  sx={{
                    m: 0,
                    p: 2,
                    borderRadius: 1,
                    bgcolor: 'action.hover',
                    cursor: 'pointer',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                    fontSize: '0.875rem',
                  }}
                >
                  {code}
                </Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', mt: 1 }}
                >
                  {copied ? 'Copied!' : 'Click the name or code to copy'}
                </Typography>
              </Box>
              <DialogContent>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: 240,
                    backgroundSize: '30px 30px',
                    backgroundImage:
                      'linear-gradient(45deg, #e6e6e6 25%, transparent 25%), linear-gradient(-45deg, #e6e6e6 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e6e6e6 75%), linear-gradient(-45deg, transparent 75%, #e6e6e6 75%)',
                  }}
                >
                  {h(selected.Component, {
                    style: { fontSize: 210, color: 'currentColor' },
                  })}
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'flex-end',
                    mt: 2,
                    gap: 2,
                  }}
                >
                  {h(selected.Component, { fontSize: 'small' })}
                  {h(selected.Component, { fontSize: 'medium' })}
                  {h(selected.Component, { fontSize: 'large' })}
                </Box>
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setSelectedIcon(null)}>Close</Button>
              </DialogActions>
            </>
          ) : null}
        </Dialog>
      </Grid>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Data Display/Material Icons',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Browse through the icons below to find the one you need. This port demo uses the bundled 156-icon Vue SvgIcon catalog and mirrors the official search, preview, and copy interactions.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SearchIcons: Story = {
  name: 'Search Icons',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
