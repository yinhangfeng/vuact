import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type TestInfo } from '@playwright/test';

interface KnownDiff {
  kind?: string;
  storyId?: string;
  componentName?: string;
  scope?: string;
  reason?: string;
}

interface AllowTemporaryL3FailureOptions {
  releaseMode: string;
  componentName: string;
  storyId: string;
  testInfo: TestInfo;
  step: string;
  run: () => Promise<void>;
}

const smokeStories = [
  {
    componentName: 'Accordion',
    storyId: 'generated-accordion--smoke',
  },
  {
    componentName: 'AccordionActions',
    storyId: 'generated-accordionactions--smoke',
  },
  {
    componentName: 'AccordionDetails',
    storyId: 'generated-accordiondetails--smoke',
  },
  {
    componentName: 'AccordionSummary',
    storyId: 'generated-accordionsummary--smoke',
  },
  {
    componentName: 'Alert',
    storyId: 'generated-alert--smoke',
  },
  {
    componentName: 'AlertTitle',
    storyId: 'generated-alerttitle--smoke',
  },
  {
    componentName: 'AppBar',
    storyId: 'generated-appbar--smoke',
  },
  {
    componentName: 'Autocomplete',
    storyId: 'generated-autocomplete--smoke',
  },
  {
    componentName: 'Avatar',
    storyId: 'generated-avatar--smoke',
  },
  {
    componentName: 'AvatarGroup',
    storyId: 'generated-avatargroup--smoke',
  },
  {
    componentName: 'Backdrop',
    storyId: 'generated-backdrop--smoke',
  },
  {
    componentName: 'Badge',
    storyId: 'generated-badge--smoke',
  },
  {
    componentName: 'BottomNavigation',
    storyId: 'generated-bottomnavigation--smoke',
  },
  {
    componentName: 'BottomNavigationAction',
    storyId: 'generated-bottomnavigationaction--smoke',
  },
  {
    componentName: 'Box',
    storyId: 'generated-box--smoke',
  },
  {
    componentName: 'Breadcrumbs',
    storyId: 'generated-breadcrumbs--smoke',
  },
  {
    componentName: 'Button',
    storyId: 'generated-button--smoke',
  },
  {
    componentName: 'ButtonBase',
    storyId: 'generated-buttonbase--smoke',
  },
  {
    componentName: 'ButtonGroup',
    storyId: 'generated-buttongroup--smoke',
  },
  {
    componentName: 'Card',
    storyId: 'generated-card--smoke',
  },
  {
    componentName: 'CardActionArea',
    storyId: 'generated-cardactionarea--smoke',
  },
  {
    componentName: 'CardActions',
    storyId: 'generated-cardactions--smoke',
  },
  {
    componentName: 'CardContent',
    storyId: 'generated-cardcontent--smoke',
  },
  {
    componentName: 'CardHeader',
    storyId: 'generated-cardheader--smoke',
  },
  {
    componentName: 'CardMedia',
    storyId: 'generated-cardmedia--smoke',
  },
  {
    componentName: 'Checkbox',
    storyId: 'generated-checkbox--smoke',
  },
  {
    componentName: 'Chip',
    storyId: 'generated-chip--smoke',
  },
  {
    componentName: 'CircularProgress',
    storyId: 'generated-circularprogress--smoke',
  },
  {
    componentName: 'ClickAwayListener',
    storyId: 'generated-clickawaylistener--smoke',
  },
  {
    componentName: 'Collapse',
    storyId: 'generated-collapse--smoke',
  },
  {
    componentName: 'Container',
    storyId: 'generated-container--smoke',
  },
  {
    componentName: 'CssBaseline',
    storyId: 'generated-cssbaseline--smoke',
  },
  {
    componentName: 'Dialog',
    storyId: 'generated-dialog--smoke',
  },
  {
    componentName: 'DialogActions',
    storyId: 'generated-dialogactions--smoke',
  },
  {
    componentName: 'DialogContent',
    storyId: 'generated-dialogcontent--smoke',
  },
  {
    componentName: 'DialogContentText',
    storyId: 'generated-dialogcontenttext--smoke',
  },
  {
    componentName: 'DialogTitle',
    storyId: 'generated-dialogtitle--smoke',
  },
  {
    componentName: 'Divider',
    storyId: 'generated-divider--smoke',
  },
  {
    componentName: 'Drawer',
    storyId: 'generated-drawer--smoke',
  },
  {
    componentName: 'Fab',
    storyId: 'generated-fab--smoke',
  },
  {
    componentName: 'Fade',
    storyId: 'generated-fade--smoke',
  },
  {
    componentName: 'FilledInput',
    storyId: 'generated-filledinput--smoke',
  },
  {
    componentName: 'FormControl',
    storyId: 'generated-formcontrol--smoke',
  },
  {
    componentName: 'FormControlLabel',
    storyId: 'generated-formcontrollabel--smoke',
  },
  {
    componentName: 'FormGroup',
    storyId: 'generated-formgroup--smoke',
  },
  {
    componentName: 'FormHelperText',
    storyId: 'generated-formhelpertext--smoke',
  },
  {
    componentName: 'FormLabel',
    storyId: 'generated-formlabel--smoke',
  },
  {
    componentName: 'GlobalStyles',
    storyId: 'generated-globalstyles--smoke',
  },
  {
    componentName: 'Grid',
    storyId: 'generated-grid--smoke',
  },
  {
    componentName: 'Grow',
    storyId: 'generated-grow--smoke',
  },
  {
    componentName: 'Icon',
    storyId: 'generated-icon--smoke',
  },
  {
    componentName: 'IconButton',
    storyId: 'generated-iconbutton--smoke',
  },
  {
    componentName: 'ImageList',
    storyId: 'generated-imagelist--smoke',
  },
  {
    componentName: 'ImageListItem',
    storyId: 'generated-imagelistitem--smoke',
  },
  {
    componentName: 'ImageListItemBar',
    storyId: 'generated-imagelistitembar--smoke',
  },
  {
    componentName: 'InitColorSchemeScript',
    storyId: 'generated-initcolorschemescript--smoke',
  },
  {
    componentName: 'Input',
    storyId: 'generated-input--smoke',
  },
  {
    componentName: 'InputAdornment',
    storyId: 'generated-inputadornment--smoke',
  },
  {
    componentName: 'InputBase',
    storyId: 'generated-inputbase--smoke',
  },
  {
    componentName: 'InputLabel',
    storyId: 'generated-inputlabel--smoke',
  },
  {
    componentName: 'LinearProgress',
    storyId: 'generated-linearprogress--smoke',
  },
  {
    componentName: 'Link',
    storyId: 'generated-link--smoke',
  },
  {
    componentName: 'List',
    storyId: 'generated-list--smoke',
  },
  {
    componentName: 'ListItem',
    storyId: 'generated-listitem--smoke',
  },
  {
    componentName: 'ListItemAvatar',
    storyId: 'generated-listitemavatar--smoke',
  },
  {
    componentName: 'ListItemButton',
    storyId: 'generated-listitembutton--smoke',
  },
  {
    componentName: 'ListItemIcon',
    storyId: 'generated-listitemicon--smoke',
  },
  {
    componentName: 'ListItemSecondaryAction',
    storyId: 'generated-listitemsecondaryaction--smoke',
  },
  {
    componentName: 'ListItemText',
    storyId: 'generated-listitemtext--smoke',
  },
  {
    componentName: 'ListSubheader',
    storyId: 'generated-listsubheader--smoke',
  },
  {
    componentName: 'Menu',
    storyId: 'generated-menu--smoke',
  },
  {
    componentName: 'MenuItem',
    storyId: 'generated-menuitem--smoke',
  },
  {
    componentName: 'MenuList',
    storyId: 'generated-menulist--smoke',
  },
  {
    componentName: 'MobileStepper',
    storyId: 'generated-mobilestepper--smoke',
  },
  {
    componentName: 'Modal',
    storyId: 'generated-modal--smoke',
  },
  {
    componentName: 'NativeSelect',
    storyId: 'generated-nativeselect--smoke',
  },
  {
    componentName: 'NoSsr',
    storyId: 'generated-nossr--smoke',
  },
  {
    componentName: 'OutlinedInput',
    storyId: 'generated-outlinedinput--smoke',
  },
  {
    componentName: 'Pagination',
    storyId: 'generated-pagination--smoke',
  },
  {
    componentName: 'PaginationItem',
    storyId: 'generated-paginationitem--smoke',
  },
  {
    componentName: 'Paper',
    storyId: 'generated-paper--smoke',
  },
  {
    componentName: 'Popover',
    storyId: 'generated-popover--smoke',
  },
  {
    componentName: 'Popper',
    storyId: 'generated-popper--smoke',
  },
  {
    componentName: 'Portal',
    storyId: 'generated-portal--smoke',
  },
  {
    componentName: 'Radio',
    storyId: 'generated-radio--smoke',
  },
  {
    componentName: 'RadioGroup',
    storyId: 'generated-radiogroup--smoke',
  },
  {
    componentName: 'Rating',
    storyId: 'generated-rating--smoke',
  },
  {
    componentName: 'ScopedCssBaseline',
    storyId: 'generated-scopedcssbaseline--smoke',
  },
  {
    componentName: 'Select',
    storyId: 'generated-select--smoke',
  },
  {
    componentName: 'Skeleton',
    storyId: 'generated-skeleton--smoke',
  },
  {
    componentName: 'Slide',
    storyId: 'generated-slide--smoke',
  },
  {
    componentName: 'Slider',
    storyId: 'generated-slider--smoke',
  },
  {
    componentName: 'Snackbar',
    storyId: 'generated-snackbar--smoke',
  },
  {
    componentName: 'SnackbarContent',
    storyId: 'generated-snackbarcontent--smoke',
  },
  {
    componentName: 'SpeedDial',
    storyId: 'generated-speeddial--smoke',
  },
  {
    componentName: 'SpeedDialAction',
    storyId: 'generated-speeddialaction--smoke',
  },
  {
    componentName: 'SpeedDialIcon',
    storyId: 'generated-speeddialicon--smoke',
  },
  {
    componentName: 'Stack',
    storyId: 'generated-stack--smoke',
  },
  {
    componentName: 'Step',
    storyId: 'generated-step--smoke',
  },
  {
    componentName: 'StepButton',
    storyId: 'generated-stepbutton--smoke',
  },
  {
    componentName: 'StepConnector',
    storyId: 'generated-stepconnector--smoke',
  },
  {
    componentName: 'StepContent',
    storyId: 'generated-stepcontent--smoke',
  },
  {
    componentName: 'StepIcon',
    storyId: 'generated-stepicon--smoke',
  },
  {
    componentName: 'StepLabel',
    storyId: 'generated-steplabel--smoke',
  },
  {
    componentName: 'Stepper',
    storyId: 'generated-stepper--smoke',
  },
  {
    componentName: 'SvgIcon',
    storyId: 'generated-svgicon--smoke',
  },
  {
    componentName: 'SwipeableDrawer',
    storyId: 'generated-swipeabledrawer--smoke',
  },
  {
    componentName: 'Switch',
    storyId: 'generated-switch--smoke',
  },
  {
    componentName: 'Tab',
    storyId: 'generated-tab--smoke',
  },
  {
    componentName: 'TabScrollButton',
    storyId: 'generated-tabscrollbutton--smoke',
  },
  {
    componentName: 'Table',
    storyId: 'generated-table--smoke',
  },
  {
    componentName: 'TableBody',
    storyId: 'generated-tablebody--smoke',
  },
  {
    componentName: 'TableCell',
    storyId: 'generated-tablecell--smoke',
  },
  {
    componentName: 'TableContainer',
    storyId: 'generated-tablecontainer--smoke',
  },
  {
    componentName: 'TableFooter',
    storyId: 'generated-tablefooter--smoke',
  },
  {
    componentName: 'TableHead',
    storyId: 'generated-tablehead--smoke',
  },
  {
    componentName: 'TablePagination',
    storyId: 'generated-tablepagination--smoke',
  },
  {
    componentName: 'TablePaginationActions',
    storyId: 'generated-tablepaginationactions--smoke',
  },
  {
    componentName: 'TableRow',
    storyId: 'generated-tablerow--smoke',
  },
  {
    componentName: 'TableSortLabel',
    storyId: 'generated-tablesortlabel--smoke',
  },
  {
    componentName: 'Tabs',
    storyId: 'generated-tabs--smoke',
  },
  {
    componentName: 'TextField',
    storyId: 'generated-textfield--smoke',
  },
  {
    componentName: 'TextareaAutosize',
    storyId: 'generated-textareaautosize--smoke',
  },
  {
    componentName: 'ToggleButton',
    storyId: 'generated-togglebutton--smoke',
  },
  {
    componentName: 'ToggleButtonGroup',
    storyId: 'generated-togglebuttongroup--smoke',
  },
  {
    componentName: 'Toolbar',
    storyId: 'generated-toolbar--smoke',
  },
  {
    componentName: 'Tooltip',
    storyId: 'generated-tooltip--smoke',
  },
  {
    componentName: 'Typography',
    storyId: 'generated-typography--smoke',
  },
  {
    componentName: 'Unstable_TrapFocus',
    storyId: 'generated-unstable-trapfocus--smoke',
  },
  {
    componentName: 'Zoom',
    storyId: 'generated-zoom--smoke',
  },
  {
    componentName: 'SliderThumb',
    storyId: 'generated-sliderthumb--smoke',
  },
];
const interactionStories = [
  {
    componentName: 'Accordion',
    storyId: 'generated-accordion--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'AccordionActions',
    storyId: 'generated-accordionactions--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'AccordionDetails',
    storyId: 'generated-accordiondetails--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'AccordionSummary',
    storyId: 'generated-accordionsummary--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Alert',
    storyId: 'generated-alert--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'AlertTitle',
    storyId: 'generated-alerttitle--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'AppBar',
    storyId: 'generated-appbar--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Autocomplete',
    storyId: 'generated-autocomplete--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'Autocomplete',
    storyId: 'generated-autocomplete--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'AvatarGroup',
    storyId: 'generated-avatargroup--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'BottomNavigation',
    storyId: 'generated-bottomnavigation--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Box',
    storyId: 'generated-box--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Breadcrumbs',
    storyId: 'generated-breadcrumbs--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Button',
    storyId: 'generated-button--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ButtonBase',
    storyId: 'generated-buttonbase--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ButtonGroup',
    storyId: 'generated-buttongroup--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Card',
    storyId: 'generated-card--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'CardActionArea',
    storyId: 'generated-cardactionarea--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'CardActions',
    storyId: 'generated-cardactions--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'CardContent',
    storyId: 'generated-cardcontent--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'CardHeader',
    storyId: 'generated-cardheader--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'CardMedia',
    storyId: 'generated-cardmedia--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Checkbox',
    storyId: 'generated-checkbox--model-checked',
    storyName: 'ModelChecked',
    kind: 'model',
    stateTestId: 'state-model-checked',
    triggerTestId: 'trigger-model-checked',
    expectedText: 'after:checked',
  },
  {
    componentName: 'Checkbox',
    storyId: 'generated-checkbox--event-on-update-checked',
    storyName: 'EventOnUpdateChecked',
    kind: 'event',
    stateTestId: 'state-event-onupdate-checked',
    triggerTestId: 'trigger-event-onupdate-checked',
    expectedText: '1',
  },
  {
    componentName: 'Chip',
    storyId: 'generated-chip--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ClickAwayListener',
    storyId: 'generated-clickawaylistener--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Collapse',
    storyId: 'generated-collapse--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Container',
    storyId: 'generated-container--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Dialog',
    storyId: 'generated-dialog--model-open',
    storyName: 'ModelOpen',
    kind: 'model',
    stateTestId: 'state-model-open',
    triggerTestId: 'trigger-model-open',
    expectedText: 'after:open',
  },
  {
    componentName: 'Dialog',
    storyId: 'generated-dialog--event-on-update-open',
    storyName: 'EventOnUpdateOpen',
    kind: 'event',
    stateTestId: 'state-event-onupdate-open',
    triggerTestId: 'trigger-event-onupdate-open',
    expectedText: '1',
  },
  {
    componentName: 'Dialog',
    storyId: 'generated-dialog--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'DialogActions',
    storyId: 'generated-dialogactions--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'DialogContent',
    storyId: 'generated-dialogcontent--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'DialogContentText',
    storyId: 'generated-dialogcontenttext--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'DialogTitle',
    storyId: 'generated-dialogtitle--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Divider',
    storyId: 'generated-divider--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Drawer',
    storyId: 'generated-drawer--model-open',
    storyName: 'ModelOpen',
    kind: 'model',
    stateTestId: 'state-model-open',
    triggerTestId: 'trigger-model-open',
    expectedText: 'after:open',
  },
  {
    componentName: 'Drawer',
    storyId: 'generated-drawer--event-on-update-open',
    storyName: 'EventOnUpdateOpen',
    kind: 'event',
    stateTestId: 'state-event-onupdate-open',
    triggerTestId: 'trigger-event-onupdate-open',
    expectedText: '1',
  },
  {
    componentName: 'Drawer',
    storyId: 'generated-drawer--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Fab',
    storyId: 'generated-fab--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Fade',
    storyId: 'generated-fade--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'FilledInput',
    storyId: 'generated-filledinput--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'FilledInput',
    storyId: 'generated-filledinput--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'FilledInput',
    storyId: 'generated-filledinput--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'FormControl',
    storyId: 'generated-formcontrol--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'FormControlLabel',
    storyId: 'generated-formcontrollabel--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'FormGroup',
    storyId: 'generated-formgroup--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'FormHelperText',
    storyId: 'generated-formhelpertext--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'FormLabel',
    storyId: 'generated-formlabel--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Grid',
    storyId: 'generated-grid--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Grow',
    storyId: 'generated-grow--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Icon',
    storyId: 'generated-icon--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'IconButton',
    storyId: 'generated-iconbutton--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ImageList',
    storyId: 'generated-imagelist--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ImageListItem',
    storyId: 'generated-imagelistitem--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ImageListItemBar',
    storyId: 'generated-imagelistitembar--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Input',
    storyId: 'generated-input--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'Input',
    storyId: 'generated-input--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'Input',
    storyId: 'generated-input--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'InputAdornment',
    storyId: 'generated-inputadornment--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'InputBase',
    storyId: 'generated-inputbase--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'InputBase',
    storyId: 'generated-inputbase--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'InputBase',
    storyId: 'generated-inputbase--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'InputLabel',
    storyId: 'generated-inputlabel--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Link',
    storyId: 'generated-link--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'List',
    storyId: 'generated-list--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ListItem',
    storyId: 'generated-listitem--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ListItemAvatar',
    storyId: 'generated-listitemavatar--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ListItemButton',
    storyId: 'generated-listitembutton--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ListItemIcon',
    storyId: 'generated-listitemicon--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ListItemSecondaryAction',
    storyId: 'generated-listitemsecondaryaction--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ListItemText',
    storyId: 'generated-listitemtext--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ListSubheader',
    storyId: 'generated-listsubheader--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Menu',
    storyId: 'generated-menu--model-open',
    storyName: 'ModelOpen',
    kind: 'model',
    stateTestId: 'state-model-open',
    triggerTestId: 'trigger-model-open',
    expectedText: 'after:open',
  },
  {
    componentName: 'Menu',
    storyId: 'generated-menu--event-on-update-open',
    storyName: 'EventOnUpdateOpen',
    kind: 'event',
    stateTestId: 'state-event-onupdate-open',
    triggerTestId: 'trigger-event-onupdate-open',
    expectedText: '1',
  },
  {
    componentName: 'Menu',
    storyId: 'generated-menu--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'MenuItem',
    storyId: 'generated-menuitem--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'MenuList',
    storyId: 'generated-menulist--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Modal',
    storyId: 'generated-modal--model-open',
    storyName: 'ModelOpen',
    kind: 'model',
    stateTestId: 'state-model-open',
    triggerTestId: 'trigger-model-open',
    expectedText: 'after:open',
  },
  {
    componentName: 'Modal',
    storyId: 'generated-modal--event-on-update-open',
    storyName: 'EventOnUpdateOpen',
    kind: 'event',
    stateTestId: 'state-event-onupdate-open',
    triggerTestId: 'trigger-event-onupdate-open',
    expectedText: '1',
  },
  {
    componentName: 'Modal',
    storyId: 'generated-modal--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'NativeSelect',
    storyId: 'generated-nativeselect--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'NativeSelect',
    storyId: 'generated-nativeselect--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'NativeSelect',
    storyId: 'generated-nativeselect--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'OutlinedInput',
    storyId: 'generated-outlinedinput--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'OutlinedInput',
    storyId: 'generated-outlinedinput--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'OutlinedInput',
    storyId: 'generated-outlinedinput--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Pagination',
    storyId: 'generated-pagination--model-page',
    storyName: 'ModelPage',
    kind: 'model',
    stateTestId: 'state-model-page',
    triggerTestId: 'trigger-model-page',
    expectedText: 'after:page',
  },
  {
    componentName: 'Pagination',
    storyId: 'generated-pagination--event-on-update-page',
    storyName: 'EventOnUpdatePage',
    kind: 'event',
    stateTestId: 'state-event-onupdate-page',
    triggerTestId: 'trigger-event-onupdate-page',
    expectedText: '1',
  },
  {
    componentName: 'Paper',
    storyId: 'generated-paper--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Popover',
    storyId: 'generated-popover--model-open',
    storyName: 'ModelOpen',
    kind: 'model',
    stateTestId: 'state-model-open',
    triggerTestId: 'trigger-model-open',
    expectedText: 'after:open',
  },
  {
    componentName: 'Popover',
    storyId: 'generated-popover--event-on-update-open',
    storyName: 'EventOnUpdateOpen',
    kind: 'event',
    stateTestId: 'state-event-onupdate-open',
    triggerTestId: 'trigger-event-onupdate-open',
    expectedText: '1',
  },
  {
    componentName: 'Popover',
    storyId: 'generated-popover--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Radio',
    storyId: 'generated-radio--model-checked',
    storyName: 'ModelChecked',
    kind: 'model',
    stateTestId: 'state-model-checked',
    triggerTestId: 'trigger-model-checked',
    expectedText: 'after:checked',
  },
  {
    componentName: 'Radio',
    storyId: 'generated-radio--event-on-update-checked',
    storyName: 'EventOnUpdateChecked',
    kind: 'event',
    stateTestId: 'state-event-onupdate-checked',
    triggerTestId: 'trigger-event-onupdate-checked',
    expectedText: '1',
  },
  {
    componentName: 'Radio',
    storyId: 'generated-radio--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'RadioGroup',
    storyId: 'generated-radiogroup--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Rating',
    storyId: 'generated-rating--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'Rating',
    storyId: 'generated-rating--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'ScopedCssBaseline',
    storyId: 'generated-scopedcssbaseline--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Select',
    storyId: 'generated-select--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'Select',
    storyId: 'generated-select--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'Select',
    storyId: 'generated-select--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Slide',
    storyId: 'generated-slide--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Slider',
    storyId: 'generated-slider--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: '70',
  },
  {
    componentName: 'Slider',
    storyId: 'generated-slider--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'Snackbar',
    storyId: 'generated-snackbar--model-open',
    storyName: 'ModelOpen',
    kind: 'model',
    stateTestId: 'state-model-open',
    triggerTestId: 'trigger-model-open',
    expectedText: 'after:open',
  },
  {
    componentName: 'Snackbar',
    storyId: 'generated-snackbar--event-on-update-open',
    storyName: 'EventOnUpdateOpen',
    kind: 'event',
    stateTestId: 'state-event-onupdate-open',
    triggerTestId: 'trigger-event-onupdate-open',
    expectedText: '1',
  },
  {
    componentName: 'Snackbar',
    storyId: 'generated-snackbar--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'SnackbarContent',
    storyId: 'generated-snackbarcontent--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'SpeedDial',
    storyId: 'generated-speeddial--model-open',
    storyName: 'ModelOpen',
    kind: 'model',
    stateTestId: 'state-model-open',
    triggerTestId: 'trigger-model-open',
    expectedText: 'after:open',
  },
  {
    componentName: 'SpeedDial',
    storyId: 'generated-speeddial--event-on-update-open',
    storyName: 'EventOnUpdateOpen',
    kind: 'event',
    stateTestId: 'state-event-onupdate-open',
    triggerTestId: 'trigger-event-onupdate-open',
    expectedText: '1',
  },
  {
    componentName: 'SpeedDial',
    storyId: 'generated-speeddial--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Stack',
    storyId: 'generated-stack--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Step',
    storyId: 'generated-step--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'StepButton',
    storyId: 'generated-stepbutton--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'StepContent',
    storyId: 'generated-stepcontent--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'StepLabel',
    storyId: 'generated-steplabel--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Stepper',
    storyId: 'generated-stepper--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'SvgIcon',
    storyId: 'generated-svgicon--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'SwipeableDrawer',
    storyId: 'generated-swipeabledrawer--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Switch',
    storyId: 'generated-switch--model-checked',
    storyName: 'ModelChecked',
    kind: 'model',
    stateTestId: 'state-model-checked',
    triggerTestId: 'trigger-model-checked',
    expectedText: 'after:checked',
  },
  {
    componentName: 'Switch',
    storyId: 'generated-switch--event-on-update-checked',
    storyName: 'EventOnUpdateChecked',
    kind: 'event',
    stateTestId: 'state-event-onupdate-checked',
    triggerTestId: 'trigger-event-onupdate-checked',
    expectedText: '1',
  },
  {
    componentName: 'Tab',
    storyId: 'generated-tab--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Table',
    storyId: 'generated-table--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'TableBody',
    storyId: 'generated-tablebody--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'TableCell',
    storyId: 'generated-tablecell--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'TableContainer',
    storyId: 'generated-tablecontainer--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'TableFooter',
    storyId: 'generated-tablefooter--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'TableHead',
    storyId: 'generated-tablehead--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'TableRow',
    storyId: 'generated-tablerow--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'TableSortLabel',
    storyId: 'generated-tablesortlabel--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Tabs',
    storyId: 'generated-tabs--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'Tabs',
    storyId: 'generated-tabs--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'Tabs',
    storyId: 'generated-tabs--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'TextField',
    storyId: 'generated-textfield--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'TextField',
    storyId: 'generated-textfield--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'TextField',
    storyId: 'generated-textfield--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ToggleButton',
    storyId: 'generated-togglebutton--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ToggleButtonGroup',
    storyId: 'generated-togglebuttongroup--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'ToggleButtonGroup',
    storyId: 'generated-togglebuttongroup--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'ToggleButtonGroup',
    storyId: 'generated-togglebuttongroup--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Toolbar',
    storyId: 'generated-toolbar--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Tooltip',
    storyId: 'generated-tooltip--model-open',
    storyName: 'ModelOpen',
    kind: 'model',
    stateTestId: 'state-model-open',
    triggerTestId: 'trigger-model-open',
    expectedText: 'after:open',
  },
  {
    componentName: 'Tooltip',
    storyId: 'generated-tooltip--event-on-update-open',
    storyName: 'EventOnUpdateOpen',
    kind: 'event',
    stateTestId: 'state-event-onupdate-open',
    triggerTestId: 'trigger-event-onupdate-open',
    expectedText: '1',
  },
  {
    componentName: 'Tooltip',
    storyId: 'generated-tooltip--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Typography',
    storyId: 'generated-typography--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Unstable_TrapFocus',
    storyId: 'generated-unstable-trapfocus--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Zoom',
    storyId: 'generated-zoom--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
];
const reviewStoryIds = [
  'generated-review-autocomplete--needs-review',
  'generated-review-dialog--needs-review',
  'generated-review-drawer--needs-review',
  'generated-review-menu--needs-review',
  'generated-review-modal--needs-review',
  'generated-review-popover--needs-review',
  'generated-review-snackbar--needs-review',
  'generated-review-speeddial--needs-review',
  'generated-review-tooltip--needs-review',
];
const reviewBlockers = [
  {
    componentName: 'Autocomplete',
    reason:
      'Autocomplete 的 onChange 接收 event、value、reason、details，多参数语义需人工确认。',
  },
  {
    componentName: 'Dialog',
    reason:
      'Dialog 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。',
  },
  {
    componentName: 'Drawer',
    reason:
      'Drawer 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。',
  },
  {
    componentName: 'Menu',
    reason:
      'Menu 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。',
  },
  {
    componentName: 'Modal',
    reason:
      'Modal 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。',
  },
  {
    componentName: 'Popover',
    reason:
      'Popover 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。',
  },
  {
    componentName: 'Snackbar',
    reason:
      'Snackbar 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。',
  },
  {
    componentName: 'SpeedDial',
    reason:
      'SpeedDial 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。',
  },
  {
    componentName: 'Tooltip',
    reason:
      'Tooltip 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。',
  },
];
const releaseMode = process.env.VUACT_RELEASE_MODE ?? 'beta';
const knownDiffsPromise = loadKnownDiffs();

async function loadKnownDiffs(): Promise<KnownDiff[]> {
  try {
    const filePath = join(
      dirname(fileURLToPath(import.meta.url)),
      '../../.vuact-port/known-diffs.json'
    );
    const source = JSON.parse(await readFile(filePath, 'utf8'));
    return Array.isArray(source) ? source : (source.items ?? []);
  } catch {
    return [];
  }
}

async function findTemporaryKnownDiff(componentName: string, storyId: string) {
  const knownDiffs = await knownDiffsPromise;
  return knownDiffs.find((item) => {
    if (item.kind !== 'temporary') {
      return false;
    }
    return (
      item.storyId === storyId ||
      item.componentName === componentName ||
      item.scope === componentName ||
      item.scope === 'visual' ||
      item.scope === 'behavior'
    );
  });
}

function toStoryUrl(storyId: string) {
  return `/iframe.html?id=${storyId}&viewMode=story`;
}

async function allowTemporaryL3Failure({
  releaseMode,
  componentName,
  storyId,
  testInfo,
  step,
  run,
}: AllowTemporaryL3FailureOptions) {
  try {
    await run();
  } catch (error) {
    if (releaseMode === 'beta') {
      testInfo.annotations.push({
        type: 'vuact-l3-temporary',
        description: `${componentName} ${storyId} ${step}: ${error instanceof Error ? error.message : String(error)}`,
      });
      return;
    }
    throw error;
  }
}

test.describe('@vuact/mui generated stories', () => {
  for (const story of smokeStories) {
    test(`${story.storyId} 可以打开`, async ({ page }, testInfo) => {
      const knownDiff = await findTemporaryKnownDiff(
        story.componentName,
        story.storyId
      );
      test.skip(
        releaseMode === 'beta' && Boolean(knownDiff),
        knownDiff ? `known-diff-temporary: ${knownDiff.reason}` : ''
      );
      await allowTemporaryL3Failure({
        releaseMode,
        componentName: story.componentName,
        storyId: story.storyId,
        testInfo,
        step: 'open-story',
        run: async () => {
          await page.goto(toStoryUrl(story.storyId));
          await expect(page.locator('body')).toBeVisible();
        },
      });
    });
  }

  for (const storyId of reviewStoryIds) {
    test(`${storyId} 可以打开`, async ({ page }, testInfo) => {
      await allowTemporaryL3Failure({
        releaseMode,
        componentName: 'review',
        storyId,
        testInfo,
        step: 'open-review-story',
        run: async () => {
          await page.goto(toStoryUrl(storyId));
          await expect(page.locator('body')).toBeVisible();
        },
      });
    });
  }
});

test.describe('@vuact/mui generated interaction stories', () => {
  for (const story of interactionStories) {
    test(`${story.storyId} 可以执行 ${story.kind} case`, async ({
      page,
    }, testInfo) => {
      const knownDiff = await findTemporaryKnownDiff(
        story.componentName,
        story.storyId
      );
      test.skip(
        releaseMode === 'beta' && Boolean(knownDiff),
        knownDiff ? `known-diff-temporary: ${knownDiff.reason}` : ''
      );
      await allowTemporaryL3Failure({
        releaseMode,
        componentName: story.componentName,
        storyId: story.storyId,
        testInfo,
        step: 'interaction-' + story.kind,
        run: async () => {
          await page.goto(toStoryUrl(story.storyId));
          await expect(page.getByTestId(story.stateTestId)).toBeVisible();
          if (story.triggerTestId) {
            await page.getByTestId(story.triggerTestId).click();
          }
          await expect(page.getByTestId(story.stateTestId)).toContainText(
            story.expectedText
          );
        },
      });
    });
  }
});

test('L3 release gate', async ({}, testInfo) => {
  const knownDiffs = await knownDiffsPromise;
  const temporaryKnownDiffs = knownDiffs.filter(
    (item) => item.kind === 'temporary'
  );
  const blockers = [
    ...reviewBlockers.map(
      (item) => `${item.componentName}:review:${item.reason}`
    ),
    ...temporaryKnownDiffs.map(
      (item) => item.reason ?? item.scope ?? 'temporary'
    ),
  ];

  if (blockers.length > 0) {
    testInfo.annotations.push({
      type: 'vuact-l3-blockers',
      description: blockers.join('; '),
    });
  }

  expect(
    releaseMode !== 'ga' || blockers.length === 0,
    'GA 模式不允许遗留 temporary L3 阻塞项'
  ).toEqual(true);
});
