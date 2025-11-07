import React from 'react';
import type { Preview } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AgentProvider } from '../src/providers/AgentProvider';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import '../src/styles/global.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: Infinity,
    },
  },
});

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
  decorators: [
    (Story) => (
      <ThemeProvider defaultMode="light">
        <AgentProvider queryClient={queryClient}>
          <div className="agent-ui-root" style={{ padding: '20px' }}>
            <Story />
          </div>
        </AgentProvider>
      </ThemeProvider>
    ),
  ],
};

export default preview;

