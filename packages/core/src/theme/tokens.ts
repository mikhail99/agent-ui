/**
 * Design system tokens for agent UI components
 */

export const agentTheme = {
  colors: {
    status: {
      idle: {
        light: '#94a3b8',
        dark: '#64748b',
      },
      active: {
        light: '#10b981',
        dark: '#059669',
      },
      busy: {
        light: '#f59e0b',
        dark: '#d97706',
      },
      error: {
        light: '#ef4444',
        dark: '#dc2626',
      },
      offline: {
        light: '#6b7280',
        dark: '#4b5563',
      },
    },
    roles: {
      orchestrator: {
        light: '#8b5cf6',
        dark: '#7c3aed',
      },
      worker: {
        light: '#3b82f6',
        dark: '#2563eb',
      },
      monitor: {
        light: '#06b6d4',
        dark: '#0891b2',
      },
      default: {
        light: '#64748b',
        dark: '#475569',
      },
    },
    background: {
      primary: {
        light: '#ffffff',
        dark: '#1e293b',
      },
      secondary: {
        light: '#f8fafc',
        dark: '#0f172a',
      },
      elevated: {
        light: '#ffffff',
        dark: '#334155',
      },
    },
    text: {
      primary: {
        light: '#0f172a',
        dark: '#f1f5f9',
      },
      secondary: {
        light: '#64748b',
        dark: '#94a3b8',
      },
      muted: {
        light: '#94a3b8',
        dark: '#64748b',
      },
    },
    border: {
      light: '#e2e8f0',
      dark: '#334155',
    },
  },
  spacing: {
    xs: '0.25rem',   // 4px
    sm: '0.5rem',    // 8px
    md: '1rem',      // 16px
    lg: '1.5rem',    // 24px
    xl: '2rem',      // 32px
    '2xl': '3rem',   // 48px
  },
  borderRadius: {
    sm: '0.25rem',
    md: '0.5rem',
    lg: '0.75rem',
    full: '9999px',
  },
  fontSize: {
    xs: '0.75rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
  },
  animations: {
    pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
    fadeIn: 'fadeIn 0.2s ease-in',
    slideIn: 'slideIn 0.3s ease-out',
  },
  transitions: {
    fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
    base: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
  },
} as const;

export type AgentTheme = typeof agentTheme;
export type ThemeMode = 'light' | 'dark';

/**
 * Generate CSS variables from theme tokens
 */
export const generateCSSVariables = (mode: ThemeMode = 'light'): Record<string, string> => {
  const vars: Record<string, string> = {};

  // Status colors
  Object.entries(agentTheme.colors.status).forEach(([status, colors]) => {
    vars[`--agent-status-${status}`] = colors[mode];
  });

  // Role colors
  Object.entries(agentTheme.colors.roles).forEach(([role, colors]) => {
    vars[`--agent-role-${role}`] = colors[mode];
  });

  // Background colors
  Object.entries(agentTheme.colors.background).forEach(([type, colors]) => {
    vars[`--agent-bg-${type}`] = colors[mode];
  });

  // Text colors
  Object.entries(agentTheme.colors.text).forEach(([type, colors]) => {
    vars[`--agent-text-${type}`] = colors[mode];
  });

  // Border color
  vars['--agent-border'] = agentTheme.colors.border[mode];

  // Spacing
  Object.entries(agentTheme.spacing).forEach(([size, value]) => {
    vars[`--agent-spacing-${size}`] = value;
  });

  // Border radius
  Object.entries(agentTheme.borderRadius).forEach(([size, value]) => {
    vars[`--agent-radius-${size}`] = value;
  });

  // Font sizes
  Object.entries(agentTheme.fontSize).forEach(([size, value]) => {
    vars[`--agent-text-${size}`] = value;
  });

  // Font weights
  Object.entries(agentTheme.fontWeight).forEach(([weight, value]) => {
    vars[`--agent-font-${weight}`] = value.toString();
  });

  // Shadows
  Object.entries(agentTheme.shadows).forEach(([size, value]) => {
    vars[`--agent-shadow-${size}`] = value;
  });

  // Transitions
  Object.entries(agentTheme.transitions).forEach(([speed, value]) => {
    vars[`--agent-transition-${speed}`] = value;
  });

  return vars;
};

/**
 * Apply CSS variables to root element
 */
export const applyCSSVariables = (mode: ThemeMode = 'light', root?: HTMLElement): void => {
  const element = root || (typeof document !== 'undefined' ? document.documentElement : null);
  if (!element) return;

  const variables = generateCSSVariables(mode);
  Object.entries(variables).forEach(([key, value]) => {
    element.style.setProperty(key, value);
  });
};

