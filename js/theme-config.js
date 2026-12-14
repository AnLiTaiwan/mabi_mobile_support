/**
 * Mabinogi Mobile Hub — Shared Tailwind Semantic Token Mapping
 * Reuses and extends the existing Tailwind runtime configuration so utility classes
 * map directly to the CSS custom properties in css/theme.css (no parallel theme system).
 */
(function () {
  'use strict';
  if (typeof tailwind === 'undefined') return;

  tailwind.config = {
    darkMode: 'class',
    theme: {
      extend: {
        fontFamily: {
          sans: [
            'Chakra Petch',
            'Noto Sans TC',
            'Noto Sans KR',
            'PingFang TC',
            'Microsoft JhengHei',
            'sans-serif',
          ],
          display: ['Cubic 11', 'Chakra Petch', 'Noto Sans TC', 'sans-serif'],
          mono: [
            'JetBrains Mono',
            'Chakra Petch',
            'ui-monospace',
            'SFMono-Regular',
            'Menlo',
            'monospace',
          ],
        },
        colors: {
          canvas: 'rgb(var(--c-bg) / <alpha-value>)',
          panel: 'rgb(var(--c-surface) / <alpha-value>)',
          slot: 'rgb(var(--c-surface-alt) / <alpha-value>)',
          elevated: 'rgb(var(--c-surface-elevated) / <alpha-value>)',
          field: 'rgb(var(--c-input-bg) / <alpha-value>)',
          ink: {
            DEFAULT: 'rgb(var(--c-ink) / <alpha-value>)',
            sub: 'rgb(var(--c-ink-sub) / <alpha-value>)',
            muted: 'rgb(var(--c-ink-muted) / <alpha-value>)',
            inverse: 'rgb(var(--c-ink-inverse) / <alpha-value>)',
          },
          line: {
            DEFAULT: 'rgb(var(--c-border) / <alpha-value>)',
            strong: 'rgb(var(--c-border-strong) / <alpha-value>)',
          },
          mana: {
            DEFAULT: 'rgb(var(--c-primary) / <alpha-value>)',
            btn: 'rgb(var(--c-primary-btn) / <alpha-value>)',
            ink: 'rgb(var(--c-primary-text) / <alpha-value>)',
          },
          gold: {
            DEFAULT: 'rgb(var(--c-accent) / <alpha-value>)',
            btn: 'rgb(var(--c-accent-btn) / <alpha-value>)',
            on: 'rgb(var(--c-accent-on-btn) / <alpha-value>)',
            ink: 'rgb(var(--c-accent-text) / <alpha-value>)',
          },
          crystal: {
            DEFAULT: 'rgb(var(--c-info) / <alpha-value>)',
            btn: 'rgb(var(--c-info-btn) / <alpha-value>)',
            ink: 'rgb(var(--c-info-text) / <alpha-value>)',
          },
          jade: {
            DEFAULT: 'rgb(var(--c-teal) / <alpha-value>)',
            ink: 'rgb(var(--c-teal-text) / <alpha-value>)',
          },
          torch: {
            DEFAULT: 'rgb(var(--c-warn) / <alpha-value>)',
            ink: 'rgb(var(--c-warn-text) / <alpha-value>)',
          },
          ruby: {
            DEFAULT: 'rgb(var(--c-danger) / <alpha-value>)',
            btn: 'rgb(var(--c-danger-btn) / <alpha-value>)',
            ink: 'rgb(var(--c-danger-text) / <alpha-value>)',
          },
          hero: {
            ink: 'rgb(var(--c-hero-ink) / <alpha-value>)',
            sub: 'rgb(var(--c-hero-sub) / <alpha-value>)',
            accent: 'rgb(var(--c-hero-accent) / <alpha-value>)',
            gain: 'rgb(var(--c-hero-gain) / <alpha-value>)',
          },
        },
        borderRadius: {
          px: 'var(--radius-none)',
        },
        boxShadow: {
          'px-sm': 'var(--shadow-px-sm)',
          px: 'var(--shadow-px)',
          'px-lg': 'var(--shadow-px-lg)',
          bevel: 'var(--shadow-bevel)',
          inset: 'var(--shadow-inset)',
        },
        spacing: {
          panel: 'var(--space-panel)',
          gap: 'var(--space-gap)',
        },
      },
    },
  };
})();
