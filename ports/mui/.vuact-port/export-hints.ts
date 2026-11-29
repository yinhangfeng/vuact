// 导出面 hints：只描述公开导出扫描修正，不处理组件桥接行为。
// MUI 会把 hooks / 工具函数也以 default export 暴露，不能仅按 default as 判断为组件。
// css / keyframes / styled 直连 @mui/material re-export 在 Vite Storybook 中会触发运行时缺失，首轮记录为 known-diff。
export default {
  entries: {
    '.': {
      kind: 'mixed',
      exports: [
        {
          name: 'Accordion',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'AccordionActions',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'AccordionDetails',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'AccordionSummary',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Alert',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'AlertTitle',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'AppBar',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Autocomplete',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Avatar',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'AvatarGroup',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Backdrop',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Badge',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'BottomNavigation',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'BottomNavigationAction',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Box',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Breadcrumbs',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Button',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ButtonBase',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ButtonGroup',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Card',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'CardActionArea',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'CardActions',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'CardContent',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'CardHeader',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'CardMedia',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Checkbox',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Chip',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'CircularProgress',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ClickAwayListener',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Collapse',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Container',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'CssBaseline',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Dialog',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'DialogActions',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'DialogContent',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'DialogContentText',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'DialogTitle',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Divider',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Drawer',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Fab',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Fade',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'FilledInput',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'FormControl',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'FormControlLabel',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'FormGroup',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'FormHelperText',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'FormLabel',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'GlobalStyles',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Grid',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Grow',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Icon',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'IconButton',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ImageList',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ImageListItem',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ImageListItemBar',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'InitColorSchemeScript',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Input',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'InputAdornment',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'InputBase',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'InputLabel',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'LinearProgress',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Link',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'List',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ListItem',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ListItemAvatar',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ListItemButton',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ListItemIcon',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ListItemSecondaryAction',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ListItemText',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ListSubheader',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Menu',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'MenuItem',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'MenuList',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'MobileStepper',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Modal',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'NativeSelect',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'NoSsr',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'OutlinedInput',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Pagination',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'PaginationItem',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Paper',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Popover',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Popper',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Portal',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Radio',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'RadioGroup',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Rating',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ScopedCssBaseline',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Select',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Skeleton',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Slide',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Slider',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Snackbar',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'SnackbarContent',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'SpeedDial',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'SpeedDialAction',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'SpeedDialIcon',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Stack',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Step',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'StepButton',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'StepConnector',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'StepContent',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'StepIcon',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'StepLabel',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Stepper',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'SvgIcon',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'SwipeableDrawer',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Switch',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Tab',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'TabScrollButton',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Table',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'TableBody',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'TableCell',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'TableContainer',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'TableFooter',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'TableHead',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'TablePagination',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'TablePaginationActions',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'TableRow',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'TableSortLabel',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Tabs',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'TextField',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'TextareaAutosize',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ToggleButton',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ToggleButtonGroup',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Toolbar',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Tooltip',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Typography',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Unstable_TrapFocus',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'Zoom',
          type: 'value',
          handling: 'r2v',
        },
        {
          name: 'ButtonGroupButtonContext',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'ButtonGroupContext',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'CssVarsProvider',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'Experimental_CssVarsProvider',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'FormLabelRoot',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'ModalManager',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'PopoverPaper',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'PopoverRoot',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'SelectFocusSourceProvider',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'SliderMark',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'SliderMarkLabel',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'SliderRail',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'SliderRoot',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'SliderThumb',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'SliderTrack',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'SliderValueLabel',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'StepContext',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'StepperContext',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'StyledEngineProvider',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'THEME_ID',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'ThemeProvider',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'accordionActionsClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'accordionClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'accordionDetailsClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'accordionSummaryClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'adaptV4Theme',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'alertClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'alertTitleClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'alpha',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'appBarClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'areEqualValues',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'autocompleteClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'avatarClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'avatarGroupClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'backdropClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'badgeClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'bottomNavigationActionClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'bottomNavigationClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'boxClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'breadcrumbsClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'buttonBaseClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'buttonClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'buttonGroupClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'capitalize',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'cardActionAreaClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'cardActionsClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'cardClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'cardContentClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'cardHeaderClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'cardMediaClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'checkboxClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'chipClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'circularProgressClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'collapseClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'colors',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'containerClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'createChainedFunction',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'createColorScheme',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'createFilterOptions',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'createStyles',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'createSvgIcon',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'createTheme',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'createTransitions',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'darkScrollbar',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'darken',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'debounce',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'decomposeColor',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'deprecatedPropType',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'dialogActionsClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'dialogClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'dialogContentClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'dialogContentTextClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'dialogTitleClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'dividerClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'drawerClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'duration',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'easing',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'emphasize',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'experimental_extendTheme',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'experimental_sx',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'extendTheme',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'fabClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'filledInputClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'formControlClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'formControlLabelClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'formGroupClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'formHelperTextClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'formLabelClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'generateUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'generateUtilityClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getAccordionActionsUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getAccordionDetailsUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getAccordionSummaryUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getAccordionUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getActiveElement',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getAlertTitleUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getAlertUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getAppBarUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getAutocompleteUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getAvatarGroupUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getAvatarUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getBackdropUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getBadgeUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getBottomNavigationActionUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getBottomNavigationUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getBreadcrumbsUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getButtonBaseUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getButtonGroupUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getButtonUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getCardActionAreaUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getCardActionsUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getCardContentUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getCardHeaderUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getCardMediaUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getCardUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getCheckboxUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getChipUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getCircularProgressUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getCollapseUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getContainerUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getContrastRatio',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getDialogActionsUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getDialogContentTextUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getDialogContentUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getDialogTitleUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getDialogUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getDividerUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getDrawerUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getFabUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getFilledInputUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getFormControlLabelUtilityClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getFormControlUtilityClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getFormGroupUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getFormHelperTextUtilityClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getFormLabelUtilityClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getGridUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getIconButtonUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getIconUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getImageListItemBarUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getImageListItemUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getImageListUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getInitColorSchemeScript',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getInputAdornmentUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getInputBaseUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getInputLabelUtilityClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getInputUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getLinearProgressUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getLinkUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getListItemAvatarUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getListItemButtonUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getListItemIconUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getListItemSecondaryActionClassesUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getListItemTextUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getListItemUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getListSubheaderUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getListUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getLuminance',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getMenuItemUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getMenuUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getMobileStepperUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getModalUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getNativeSelectUtilityClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getOffsetLeft',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getOffsetTop',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getOpenInteractionType',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getOutlinedInputUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getOverlayAlpha',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getPaginationItemUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getPaginationUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getPaperUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getPopoverUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getPopperUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getRadioGroupUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getRadioUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getRatingUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getScopedCssBaselineUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getSelectUtilityClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getSkeletonUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getSliderUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getSnackbarContentUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getSnackbarUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getSpeedDialActionUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getSpeedDialIconUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getSpeedDialUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getStepButtonUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getStepConnectorUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getStepContentUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getStepIconUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getStepLabelUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getStepUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getStepperUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getSvgIconUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getSwitchUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTabScrollButtonUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTabUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTableBodyUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTableCellUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTableContainerUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTableFooterUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTableHeadUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTablePaginationUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTableRowUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTableSortLabelUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTableUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTabsUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTextFieldUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getToggleButtonGroupUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getToggleButtonUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getToolbarUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTooltipUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTouchRippleUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'getTypographyUtilityClass',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'gridClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'hexToRgb',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'hslToRgb',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'iconButtonClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'iconClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'imageListClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'imageListItemBarClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'imageListItemClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'inputAdornmentClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'inputBaseClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'inputClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'inputLabelClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'isEmpty',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'isMuiElement',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'lighten',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'linearProgressClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'linkClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'listClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'listItemAvatarClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'listItemButtonClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'listItemClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'listItemIconClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'listItemSecondaryActionClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'listItemTextClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'listSubheaderClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'major',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'makeStyles',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'menuClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'menuItemClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'mergeSlotProps',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'minor',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'mobileStepperClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'modalClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'nativeSelectClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'outlinedInputClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'ownerDocument',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'ownerWindow',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'paginationClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'paginationItemClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'paperClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'patch',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'popoverClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'popperClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'prerelease',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'private_createMixins',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'private_createTypography',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'private_excludeVariablesFromRoot',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'radioClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'radioGroupClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'ratingClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'recomposeColor',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'requirePropFactory',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'responsiveFontSizes',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'rgbToHex',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'scopedCssBaselineClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'selectClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'setRef',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'shouldSkipGeneratingVar',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'skeletonClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'sliderClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'snackbarClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'snackbarContentClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'speedDialActionClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'speedDialClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'speedDialIconClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'stackClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'stepButtonClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'stepClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'stepConnectorClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'stepContentClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'stepIconClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'stepLabelClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'stepperClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'svgIconClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'switchClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'tabClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'tabScrollButtonClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'tableBodyClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'tableCellClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'tableClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'tableContainerClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'tableFooterClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'tableHeadClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'tablePaginationActionsClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'tablePaginationClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'tableRowClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'tableSortLabelClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'tabsClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'textFieldClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'toggleButtonClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'toggleButtonGroupClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'toolbarClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'tooltipClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'touchRippleClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'typographyClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'unstable_ClassNameGenerator',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'unstable_composeClasses',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'unstable_createBreakpoints',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'unstable_createMuiStrictModeTheme',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'unstable_getUnit',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'unstable_memoTheme',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'unstable_toUnitless',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'unstable_useEnhancedEffect',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'unstable_useId',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'unsupportedProp',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'useAutocomplete',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'useColorScheme',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'useControlled',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'useEventCallback',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'useForkRef',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'useFormControl',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'useMediaQuery',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'usePagination',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'useRadioGroup',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'useScrollTrigger',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'useSelectFocusSource',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'useStepContext',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'useStepperContext',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'useTheme',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'useThemeProps',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'version',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'withStyles',
          type: 'value',
          handling: 'reexport',
        },
        {
          name: 'withTheme',
          type: 'value',
          handling: 'reexport',
        },
      ],
    },
  },
} as const;
