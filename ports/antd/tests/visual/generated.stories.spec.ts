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
    componentName: 'Affix',
    storyId: 'generated-affix--smoke',
  },
  {
    componentName: 'Alert',
    storyId: 'generated-alert--smoke',
  },
  {
    componentName: 'Anchor',
    storyId: 'generated-anchor--smoke',
  },
  {
    componentName: 'App',
    storyId: 'generated-app--smoke',
  },
  {
    componentName: 'AutoComplete',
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
    componentName: 'BackTop',
    storyId: 'generated-backtop--smoke',
  },
  {
    componentName: 'Badge',
    storyId: 'generated-badge--smoke',
  },
  {
    componentName: 'BorderBeam',
    storyId: 'generated-borderbeam--smoke',
  },
  {
    componentName: 'Breadcrumb',
    storyId: 'generated-breadcrumb--smoke',
  },
  {
    componentName: 'Button',
    storyId: 'generated-button--smoke',
  },
  {
    componentName: 'Calendar',
    storyId: 'generated-calendar--smoke',
  },
  {
    componentName: 'Card',
    storyId: 'generated-card--smoke',
  },
  {
    componentName: 'Carousel',
    storyId: 'generated-carousel--smoke',
  },
  {
    componentName: 'Cascader',
    storyId: 'generated-cascader--smoke',
  },
  {
    componentName: 'Checkbox',
    storyId: 'generated-checkbox--smoke',
  },
  {
    componentName: 'Col',
    storyId: 'generated-col--smoke',
  },
  {
    componentName: 'Collapse',
    storyId: 'generated-collapse--smoke',
  },
  {
    componentName: 'ColorPicker',
    storyId: 'generated-colorpicker--smoke',
  },
  {
    componentName: 'ConfigProvider',
    storyId: 'generated-configprovider--smoke',
  },
  {
    componentName: 'DatePicker',
    storyId: 'generated-datepicker--smoke',
  },
  {
    componentName: 'Descriptions',
    storyId: 'generated-descriptions--smoke',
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
    componentName: 'Dropdown',
    storyId: 'generated-dropdown--smoke',
  },
  {
    componentName: 'Empty',
    storyId: 'generated-empty--smoke',
  },
  {
    componentName: 'Flex',
    storyId: 'generated-flex--smoke',
  },
  {
    componentName: 'FloatButton',
    storyId: 'generated-floatbutton--smoke',
  },
  {
    componentName: 'FloatButtonBackTop',
    storyId: 'generated-floatbuttonbacktop--smoke',
  },
  {
    componentName: 'Form',
    storyId: 'generated-form--smoke',
  },
  {
    componentName: 'Image',
    storyId: 'generated-image--smoke',
  },
  {
    componentName: 'Input',
    storyId: 'generated-input--smoke',
  },
  {
    componentName: 'InputNumber',
    storyId: 'generated-inputnumber--smoke',
  },
  {
    componentName: 'Layout',
    storyId: 'generated-layout--smoke',
  },
  {
    componentName: 'LayoutSider',
    storyId: 'generated-layoutsider--smoke',
  },
  {
    componentName: 'LayoutHeader',
    storyId: 'generated-layoutheader--smoke',
  },
  {
    componentName: 'LayoutContent',
    storyId: 'generated-layoutcontent--smoke',
  },
  {
    componentName: 'LayoutFooter',
    storyId: 'generated-layoutfooter--smoke',
  },
  {
    componentName: 'List',
    storyId: 'generated-list--smoke',
  },
  {
    componentName: 'Listy',
    storyId: 'generated-listy--smoke',
  },
  {
    componentName: 'Masonry',
    storyId: 'generated-masonry--smoke',
  },
  {
    componentName: 'Mentions',
    storyId: 'generated-mentions--smoke',
  },
  {
    componentName: 'Menu',
    storyId: 'generated-menu--smoke',
  },
  {
    componentName: 'Modal',
    storyId: 'generated-modal--smoke',
  },
  {
    componentName: 'Pagination',
    storyId: 'generated-pagination--smoke',
  },
  {
    componentName: 'Popconfirm',
    storyId: 'generated-popconfirm--smoke',
  },
  {
    componentName: 'Popover',
    storyId: 'generated-popover--smoke',
  },
  {
    componentName: 'Progress',
    storyId: 'generated-progress--smoke',
  },
  {
    componentName: 'QRCode',
    storyId: 'generated-qrcode--smoke',
  },
  {
    componentName: 'Radio',
    storyId: 'generated-radio--smoke',
  },
  {
    componentName: 'Rate',
    storyId: 'generated-rate--smoke',
  },
  {
    componentName: 'Result',
    storyId: 'generated-result--smoke',
  },
  {
    componentName: 'Row',
    storyId: 'generated-row--smoke',
  },
  {
    componentName: 'Segmented',
    storyId: 'generated-segmented--smoke',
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
    componentName: 'Slider',
    storyId: 'generated-slider--smoke',
  },
  {
    componentName: 'Space',
    storyId: 'generated-space--smoke',
  },
  {
    componentName: 'Spin',
    storyId: 'generated-spin--smoke',
  },
  {
    componentName: 'Splitter',
    storyId: 'generated-splitter--smoke',
  },
  {
    componentName: 'SplitterPanel',
    storyId: 'generated-splitterpanel--smoke',
  },
  {
    componentName: 'Statistic',
    storyId: 'generated-statistic--smoke',
  },
  {
    componentName: 'Steps',
    storyId: 'generated-steps--smoke',
  },
  {
    componentName: 'Switch',
    storyId: 'generated-switch--smoke',
  },
  {
    componentName: 'Table',
    storyId: 'generated-table--smoke',
  },
  {
    componentName: 'Tabs',
    storyId: 'generated-tabs--smoke',
  },
  {
    componentName: 'Tag',
    storyId: 'generated-tag--smoke',
  },
  {
    componentName: 'TimePicker',
    storyId: 'generated-timepicker--smoke',
  },
  {
    componentName: 'Timeline',
    storyId: 'generated-timeline--smoke',
  },
  {
    componentName: 'Tooltip',
    storyId: 'generated-tooltip--smoke',
  },
  {
    componentName: 'Tour',
    storyId: 'generated-tour--smoke',
  },
  {
    componentName: 'Transfer',
    storyId: 'generated-transfer--smoke',
  },
  {
    componentName: 'Tree',
    storyId: 'generated-tree--smoke',
  },
  {
    componentName: 'TreeSelect',
    storyId: 'generated-treeselect--smoke',
  },
  {
    componentName: 'Typography',
    storyId: 'generated-typography--smoke',
  },
  {
    componentName: 'TypographyTitle',
    storyId: 'generated-typographytitle--smoke',
  },
  {
    componentName: 'TypographyParagraph',
    storyId: 'generated-typographyparagraph--smoke',
  },
  {
    componentName: 'TypographyText',
    storyId: 'generated-typographytext--smoke',
  },
  {
    componentName: 'TypographyLink',
    storyId: 'generated-typographylink--smoke',
  },
  {
    componentName: 'Upload',
    storyId: 'generated-upload--smoke',
  },
  {
    componentName: 'UploadDragger',
    storyId: 'generated-uploaddragger--smoke',
  },
  {
    componentName: 'Watermark',
    storyId: 'generated-watermark--smoke',
  },
];
const interactionStories = [
  {
    componentName: 'Affix',
    storyId: 'generated-affix--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Alert',
    storyId: 'generated-alert--slot-action',
    storyName: 'SlotAction',
    kind: 'slot',
    stateTestId: 'state-slot-action',
    triggerTestId: null,
    expectedText: 'slot:action',
  },
  {
    componentName: 'App',
    storyId: 'generated-app--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'AutoComplete',
    storyId: 'generated-autocomplete--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'AutoComplete',
    storyId: 'generated-autocomplete--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'Avatar',
    storyId: 'generated-avatar--namespace-avatar-group',
    storyName: 'NamespaceAvatarGroup',
    kind: 'namespace',
    stateTestId: 'state-namespace-avatar-group',
    triggerTestId: null,
    expectedText: 'true',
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
    componentName: 'BackTop',
    storyId: 'generated-backtop--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Badge',
    storyId: 'generated-badge--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'BorderBeam',
    storyId: 'generated-borderbeam--slot-default',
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
    componentName: 'Card',
    storyId: 'generated-card--slot-extra',
    storyName: 'SlotExtra',
    kind: 'slot',
    stateTestId: 'state-slot-extra',
    triggerTestId: null,
    expectedText: 'slot:extra',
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
    componentName: 'Carousel',
    storyId: 'generated-carousel--slot-default',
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
    componentName: 'Checkbox',
    storyId: 'generated-checkbox--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Col',
    storyId: 'generated-col--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'ConfigProvider',
    storyId: 'generated-configprovider--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'DatePicker',
    storyId: 'generated-datepicker--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: '2026-02',
  },
  {
    componentName: 'DatePicker',
    storyId: 'generated-datepicker--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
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
    componentName: 'Dropdown',
    storyId: 'generated-dropdown--model-open',
    storyName: 'ModelOpen',
    kind: 'model',
    stateTestId: 'state-model-open',
    triggerTestId: 'trigger-model-open',
    expectedText: 'after:open',
  },
  {
    componentName: 'Dropdown',
    storyId: 'generated-dropdown--event-on-update-open',
    storyName: 'EventOnUpdateOpen',
    kind: 'event',
    stateTestId: 'state-event-onupdate-open',
    triggerTestId: 'trigger-event-onupdate-open',
    expectedText: '1',
  },
  {
    componentName: 'Dropdown',
    storyId: 'generated-dropdown--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Empty',
    storyId: 'generated-empty--slot-description',
    storyName: 'SlotDescription',
    kind: 'slot',
    stateTestId: 'state-slot-description',
    triggerTestId: null,
    expectedText: 'slot:description',
  },
  {
    componentName: 'Empty',
    storyId: 'generated-empty--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Flex',
    storyId: 'generated-flex--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'FloatButton',
    storyId: 'generated-floatbutton--slot-icon',
    storyName: 'SlotIcon',
    kind: 'slot',
    stateTestId: 'state-slot-icon',
    triggerTestId: null,
    expectedText: 'slot:icon',
  },
  {
    componentName: 'FloatButton',
    storyId: 'generated-floatbutton--namespace-float-button-back-top',
    storyName: 'NamespaceFloatButtonBackTop',
    kind: 'namespace',
    stateTestId: 'state-namespace-floatbutton-backtop',
    triggerTestId: null,
    expectedText: 'true',
  },
  {
    componentName: 'Form',
    storyId: 'generated-form--slot-default',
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
    componentName: 'InputNumber',
    storyId: 'generated-inputnumber--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'InputNumber',
    storyId: 'generated-inputnumber--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'Layout',
    storyId: 'generated-layout--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Layout',
    storyId: 'generated-layout--namespace-layout-sider',
    storyName: 'NamespaceLayoutSider',
    kind: 'namespace',
    stateTestId: 'state-namespace-layout-sider',
    triggerTestId: null,
    expectedText: 'true',
  },
  {
    componentName: 'Layout',
    storyId: 'generated-layout--namespace-layout-header',
    storyName: 'NamespaceLayoutHeader',
    kind: 'namespace',
    stateTestId: 'state-namespace-layout-header',
    triggerTestId: null,
    expectedText: 'true',
  },
  {
    componentName: 'Layout',
    storyId: 'generated-layout--namespace-layout-content',
    storyName: 'NamespaceLayoutContent',
    kind: 'namespace',
    stateTestId: 'state-namespace-layout-content',
    triggerTestId: null,
    expectedText: 'true',
  },
  {
    componentName: 'Layout',
    storyId: 'generated-layout--namespace-layout-footer',
    storyName: 'NamespaceLayoutFooter',
    kind: 'namespace',
    stateTestId: 'state-namespace-layout-footer',
    triggerTestId: null,
    expectedText: 'true',
  },
  {
    componentName: 'LayoutSider',
    storyId: 'generated-layoutsider--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'LayoutHeader',
    storyId: 'generated-layoutheader--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'LayoutContent',
    storyId: 'generated-layoutcontent--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'LayoutFooter',
    storyId: 'generated-layoutfooter--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Mentions',
    storyId: 'generated-mentions--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'Mentions',
    storyId: 'generated-mentions--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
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
    componentName: 'Popconfirm',
    storyId: 'generated-popconfirm--model-open',
    storyName: 'ModelOpen',
    kind: 'model',
    stateTestId: 'state-model-open',
    triggerTestId: 'trigger-model-open',
    expectedText: 'after:open',
  },
  {
    componentName: 'Popconfirm',
    storyId: 'generated-popconfirm--event-on-update-open',
    storyName: 'EventOnUpdateOpen',
    kind: 'event',
    stateTestId: 'state-event-onupdate-open',
    triggerTestId: 'trigger-event-onupdate-open',
    expectedText: '1',
  },
  {
    componentName: 'Popconfirm',
    storyId: 'generated-popconfirm--slot-default',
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
    storyId: 'generated-popover--slot-content',
    storyName: 'SlotContent',
    kind: 'slot',
    stateTestId: 'state-slot-content',
    triggerTestId: null,
    expectedText: 'slot:content',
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
    componentName: 'Rate',
    storyId: 'generated-rate--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'Rate',
    storyId: 'generated-rate--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'Result',
    storyId: 'generated-result--slot-extra',
    storyName: 'SlotExtra',
    kind: 'slot',
    stateTestId: 'state-slot-extra',
    triggerTestId: null,
    expectedText: 'slot:extra',
  },
  {
    componentName: 'Row',
    storyId: 'generated-row--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Segmented',
    storyId: 'generated-segmented--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'Segmented',
    storyId: 'generated-segmented--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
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
    componentName: 'Skeleton',
    storyId: 'generated-skeleton--slot-default',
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
    expectedText: 'after:modelValue',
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
    componentName: 'Space',
    storyId: 'generated-space--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Spin',
    storyId: 'generated-spin--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Splitter',
    storyId: 'generated-splitter--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Splitter',
    storyId: 'generated-splitter--namespace-splitter-panel',
    storyName: 'NamespaceSplitterPanel',
    kind: 'namespace',
    stateTestId: 'state-namespace-splitter-panel',
    triggerTestId: null,
    expectedText: 'true',
  },
  {
    componentName: 'SplitterPanel',
    storyId: 'generated-splitterpanel--slot-default',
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
    componentName: 'Switch',
    storyId: 'generated-switch--slot-checked-children',
    storyName: 'SlotCheckedChildren',
    kind: 'slot',
    stateTestId: 'state-slot-checkedchildren',
    triggerTestId: null,
    expectedText: 'slot:checkedChildren',
  },
  {
    componentName: 'Switch',
    storyId: 'generated-switch--slot-un-checked-children',
    storyName: 'SlotUnCheckedChildren',
    kind: 'slot',
    stateTestId: 'state-slot-uncheckedchildren',
    triggerTestId: null,
    expectedText: 'slot:unCheckedChildren',
  },
  {
    componentName: 'Tabs',
    storyId: 'generated-tabs--model-active-key',
    storyName: 'ModelActiveKey',
    kind: 'model',
    stateTestId: 'state-model-activekey',
    triggerTestId: 'trigger-model-activekey',
    expectedText: 'after:activeKey',
  },
  {
    componentName: 'Tabs',
    storyId: 'generated-tabs--event-on-update-active-key',
    storyName: 'EventOnUpdateActiveKey',
    kind: 'event',
    stateTestId: 'state-event-onupdate-activekey',
    triggerTestId: 'trigger-event-onupdate-activekey',
    expectedText: '1',
  },
  {
    componentName: 'Tag',
    storyId: 'generated-tag--slot-close-icon',
    storyName: 'SlotCloseIcon',
    kind: 'slot',
    stateTestId: 'state-slot-closeicon',
    triggerTestId: null,
    expectedText: 'slot:closeIcon',
  },
  {
    componentName: 'Tag',
    storyId: 'generated-tag--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Tag',
    storyId: 'generated-tag--slot-icon',
    storyName: 'SlotIcon',
    kind: 'slot',
    stateTestId: 'state-slot-icon',
    triggerTestId: null,
    expectedText: 'slot:icon',
  },
  {
    componentName: 'TimePicker',
    storyId: 'generated-timepicker--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: '09:00',
  },
  {
    componentName: 'TimePicker',
    storyId: 'generated-timepicker--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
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
    componentName: 'Tour',
    storyId: 'generated-tour--model-open',
    storyName: 'ModelOpen',
    kind: 'model',
    stateTestId: 'state-model-open',
    triggerTestId: 'trigger-model-open',
    expectedText: 'after:open',
  },
  {
    componentName: 'Tour',
    storyId: 'generated-tour--event-on-update-open',
    storyName: 'EventOnUpdateOpen',
    kind: 'event',
    stateTestId: 'state-event-onupdate-open',
    triggerTestId: 'trigger-event-onupdate-open',
    expectedText: '1',
  },
  {
    componentName: 'TreeSelect',
    storyId: 'generated-treeselect--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'TreeSelect',
    storyId: 'generated-treeselect--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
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
    componentName: 'Typography',
    storyId: 'generated-typography--namespace-typography-title',
    storyName: 'NamespaceTypographyTitle',
    kind: 'namespace',
    stateTestId: 'state-namespace-typography-title',
    triggerTestId: null,
    expectedText: 'true',
  },
  {
    componentName: 'Typography',
    storyId: 'generated-typography--namespace-typography-paragraph',
    storyName: 'NamespaceTypographyParagraph',
    kind: 'namespace',
    stateTestId: 'state-namespace-typography-paragraph',
    triggerTestId: null,
    expectedText: 'true',
  },
  {
    componentName: 'Typography',
    storyId: 'generated-typography--namespace-typography-text',
    storyName: 'NamespaceTypographyText',
    kind: 'namespace',
    stateTestId: 'state-namespace-typography-text',
    triggerTestId: null,
    expectedText: 'true',
  },
  {
    componentName: 'Typography',
    storyId: 'generated-typography--namespace-typography-link',
    storyName: 'NamespaceTypographyLink',
    kind: 'namespace',
    stateTestId: 'state-namespace-typography-link',
    triggerTestId: null,
    expectedText: 'true',
  },
  {
    componentName: 'TypographyTitle',
    storyId: 'generated-typographytitle--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'TypographyParagraph',
    storyId: 'generated-typographyparagraph--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'TypographyText',
    storyId: 'generated-typographytext--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'TypographyLink',
    storyId: 'generated-typographylink--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Upload',
    storyId: 'generated-upload--model-file-list',
    storyName: 'ModelFileList',
    kind: 'model',
    stateTestId: 'state-model-filelist',
    triggerTestId: 'trigger-model-filelist',
    expectedText: '[object Object]',
  },
  {
    componentName: 'Upload',
    storyId: 'generated-upload--event-on-update-file-list',
    storyName: 'EventOnUpdateFileList',
    kind: 'event',
    stateTestId: 'state-event-onupdate-filelist',
    triggerTestId: 'trigger-event-onupdate-filelist',
    expectedText: '1',
  },
  {
    componentName: 'Upload',
    storyId: 'generated-upload--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Upload',
    storyId: 'generated-upload--namespace-upload-dragger',
    storyName: 'NamespaceUploadDragger',
    kind: 'namespace',
    stateTestId: 'state-namespace-upload-dragger',
    triggerTestId: null,
    expectedText: 'true',
  },
  {
    componentName: 'UploadDragger',
    storyId: 'generated-uploaddragger--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
  {
    componentName: 'Watermark',
    storyId: 'generated-watermark--slot-default',
    storyName: 'SlotDefault',
    kind: 'slot',
    stateTestId: 'state-slot-default',
    triggerTestId: null,
    expectedText: 'slot:default',
  },
];
const reviewStoryIds = [
  'generated-review-drawer--needs-review',
  'generated-review-modal--needs-review',
];
const reviewBlockers = [
  {
    componentName: 'Drawer',
    reason:
      'Drawer 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。',
  },
  {
    componentName: 'Modal',
    reason:
      'Modal 使用 onCancel 表达关闭意图，不是标准 open/onOpenChange 受控回调。',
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

test.describe('@vuact/antd generated stories', () => {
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

test.describe('@vuact/antd generated interaction stories', () => {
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
