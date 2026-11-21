import { defineConfig } from 'vitepress';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url)));
// GitHub Pages serves the site from /<repo>/; override with DOCS_BASE=/ for a custom domain
const base = process.env.DOCS_BASE || '/lensglass/';

export default defineConfig({
  title: 'lensglass',
  description: 'Apple-style Liquid Glass for the web: real refraction with WebGPU, plus a CSS/SVG route for glass over live DOM.',
  base,
  lang: 'en-US',
  cleanUrls: true,
  lastUpdated: true,
  // the demos, lab and examples are plain HTML copied into public/ (see scripts/copy-demos.mjs)
  ignoreDeadLinks: [/^\/(demos|lab|examples)\//, /^\.\.?\/(demos|lab|examples)\//],
  head: [
    ['meta', { name: 'theme-color', content: '#0a84ff' }],
    ['meta', { property: 'og:title', content: 'lensglass — liquid glass for the web' }],
    ['meta', { property: 'og:description', content: 'Real refraction, adaptive tone and liquid motion for web interfaces.' }],
    ['link', { rel: 'icon', href: `${base}favicon.svg`, type: 'image/svg+xml' }],
  ],
  themeConfig: {
    logo: '/favicon.svg',
    nav: [
      { text: 'Guide', link: '/guide/getting-started', activeMatch: '/guide/' },
      { text: 'API', link: '/api/', activeMatch: '/api/' },
      { text: 'Demos', link: '/demos' },
      { text: `v${pkg.version}`, items: [
        { text: 'Changelog', link: '/changelog' },
        { text: 'npm', link: `https://www.npmjs.com/package/${pkg.name}` },
      ] },
    ],
    sidebar: {
      '/guide/': [
        { text: 'Introduction', items: [
          { text: 'What is lensglass?', link: '/guide/what-is-lensglass' },
          { text: 'Getting started', link: '/guide/getting-started' },
          { text: 'Choosing a route', link: '/guide/routes' },
        ] },
        { text: 'Using it', items: [
          { text: 'CSS route (live DOM)', link: '/guide/css-route' },
          { text: 'WebGPU route', link: '/guide/gpu-route' },
          { text: 'Mixing both routes', link: '/guide/mixing-routes' },
          { text: 'Parameters & presets', link: '/guide/parameters' },
          { text: 'Adaptive light & dark', link: '/guide/tone' },
          { text: 'Motion & interaction', link: '/guide/motion' },
          { text: 'Frameworks (React, Vue, Svelte)', link: '/guide/frameworks' },
        ] },
        { text: 'Quality', items: [
          { text: 'Accessibility', link: '/guide/accessibility' },
          { text: 'Browser support & performance', link: '/guide/browser-support' },
          { text: 'Troubleshooting', link: '/guide/troubleshooting' },
        ] },
        { text: 'Background', items: [
          { text: 'How Liquid Glass works', link: '/guide/research' },
        ] },
      ],
      '/api/': [
        { text: 'API reference', items: [
          { text: 'Overview', link: '/api/' },
          { text: 'applyGlass / CssGlass', link: '/api/css-glass' },
          { text: 'GlassLayer', link: '/api/glass-layer' },
          { text: 'GlassRenderer', link: '/api/renderer' },
          { text: 'Parameters', link: '/api/parameters' },
          { text: 'Utilities', link: '/api/utilities' },
        ] },
      ],
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/otabekoff/lensglass' }],
    search: { provider: 'local' },
    editLink: { pattern: 'https://github.com/otabekoff/lensglass/edit/main/docs/:path', text: 'Edit this page on GitHub' },
    footer: { message: 'Released under the MIT License. “Liquid Glass” is Apple’s name for its material; this project is not affiliated with Apple.', copyright: '© 2026 Mohirlab' },
    outline: { level: [2, 3] },
  },
  vite: {
    // the playground imports the library straight from ../src
    server: { fs: { allow: ['..'] } },
  },
});
