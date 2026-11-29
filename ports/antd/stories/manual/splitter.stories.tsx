// @ts-nocheck
import { createElement } from 'react';
import { Splitter as ReactSplitter } from 'antd';
import { h, ref } from 'vue';
import { Splitter } from '../../src';

const meta = {
  title: 'Manual/Splitter',
};

export default meta;

const panelContent = (text) =>
  createElement(
    'div',
    {
      style: {
        alignItems: 'center',
        color: '#8c8c8c',
        display: 'flex',
        fontWeight: 600,
        height: '100%',
        justifyContent: 'center',
        whiteSpace: 'nowrap',
      },
    },
    text
  );

const panel = (props, text) =>
  createElement(ReactSplitter.Panel, props, panelContent(text));

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'splitter-basic-story' }, [
        h(Splitter, {
          style: {
            boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
            height: '200px',
          },
          children: [
            panel({ defaultSize: '40%', min: '20%', max: '70%' }, 'First'),
            panel({}, 'Second'),
          ],
        }),
      ]),
  }),
};

export const Collapsible = {
  render: () => ({
    setup: () => {
      const motion = ref(true);

      return () =>
        h(
          'section',
          {
            'data-testid': 'splitter-collapsible-story',
            style: {
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            },
          },
          [
            h(
              'p',
              { 'data-testid': 'splitter-motion-state' },
              `motion: ${motion.value ? 'on' : 'off'}`
            ),
            h(
              'button',
              {
                type: 'button',
                onClick: () => {
                  motion.value = !motion.value;
                },
              },
              'Toggle motion'
            ),
            h(Splitter, {
              collapsible: { motion: motion.value },
              style: {
                boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
                height: '200px',
              },
              children: [
                panel({ collapsible: true, min: '20%' }, 'First'),
                panel({ collapsible: true }, 'Second'),
              ],
            }),
            h(Splitter, {
              collapsible: { motion: motion.value },
              orientation: 'vertical',
              style: {
                boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
                height: '260px',
              },
              children: [
                panel({ collapsible: true, min: '20%' }, 'Vertical First'),
                panel({ collapsible: true }, 'Vertical Second'),
              ],
            }),
          ]
        );
    },
  }),
};

export const CollapsibleIcon = {
  render: () => ({
    setup: () => {
      const mode = ref(true);
      const label = () => {
        if (mode.value === 'auto') {
          return 'Auto';
        }

        return mode.value ? 'True' : 'False';
      };

      return () =>
        h('section', { 'data-testid': 'splitter-icon-story' }, [
          h('p', { 'data-testid': 'splitter-icon-state' }, label()),
          h(
            'div',
            { style: { display: 'flex', gap: '8px', marginBottom: '12px' } },
            [
              h(
                'button',
                {
                  type: 'button',
                  onClick: () => {
                    mode.value = 'auto';
                  },
                },
                'Auto'
              ),
              h(
                'button',
                {
                  type: 'button',
                  onClick: () => {
                    mode.value = true;
                  },
                },
                'True'
              ),
              h(
                'button',
                {
                  type: 'button',
                  onClick: () => {
                    mode.value = false;
                  },
                },
                'False'
              ),
            ]
          ),
          h(Splitter, {
            style: {
              boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
              height: '200px',
            },
            children: [
              panel(
                {
                  collapsible: {
                    end: true,
                    showCollapsibleIcon: mode.value,
                    start: true,
                  },
                  min: '20%',
                },
                'First'
              ),
              panel(
                {
                  collapsible: {
                    end: true,
                    showCollapsibleIcon: mode.value,
                    start: true,
                  },
                },
                'Second'
              ),
              panel(
                {
                  collapsible: {
                    end: true,
                    showCollapsibleIcon: mode.value,
                    start: true,
                  },
                },
                'Third'
              ),
            ],
          }),
        ]);
    },
  }),
};
