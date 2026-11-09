import React from 'react';
import type { Preview } from '@storybook/react';

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    viewport: {
      viewports: {
        mobileDefault: {
          name: 'Mobile 390x844 (Carnet Immo)',
          styles: {
            width: '390px',
            height: '844px',
          },
          type: 'mobile',
        },
      },
      defaultViewport: 'mobileDefault',
    },
    backgrounds: {
      default: 'crepi-light',
      values: [
        { name: 'crepi-light', value: '#E8EBE6' },
        { name: 'crepi-dark', value: '#121917' },
        { name: 'white', value: '#FFFFFF' },
        { name: 'dark', value: '#10141A' },
      ],
    },
  },
  decorators: [
    (Story) => (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100%',
          padding: 16,
          boxSizing: 'border-box',
        }}
      >
        <Story />
      </div>
    ),
  ],
};

export default preview;
