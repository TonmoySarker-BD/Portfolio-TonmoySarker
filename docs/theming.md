# Theming Guide

The portfolio uses a centralized CSS variable system for theming, built on top of Tailwind CSS v4 and shadcn/ui.

## 1. How the Central Color System Works

All primary colors, surface colors, and semantic colors are defined in `src/app/globals.css` using `oklch` color values. Tailwind v4 reads these CSS variables directly.

```css
@theme {
  --color-brand-50: var(--brand-50);
  --color-brand-500: var(--brand-500);
  /* ... */
}
```

## 2. Changing the Brand Color

To change the primary brand color across the entire site, simply modify the hue value in `src/app/globals.css`.

The default hue is `250` (Blue).
```css
:root {
  --brand-500: oklch(0.56 0.18 250);
}
```

**Examples of different hues:**
- Emerald Green: `160` -> `oklch(0.56 0.18 160)`
- Violet/Purple: `290` -> `oklch(0.56 0.18 290)`
- Rose/Red: `15` -> `oklch(0.56 0.18 15)`
- Amber/Orange: `60` -> `oklch(0.56 0.18 60)`

Change the hue for all `--brand-*` variables to keep the scale consistent.

## 3. Changing Fonts

Fonts are configured via `next/font/google` in `src/app/layout.tsx`.

1. Import your desired font:
   ```typescript
   import { Inter } from 'next/font/google';
   const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
   ```
2. Apply the CSS variable to the body class.
3. Tailwind v4 will pick up the `--font-sans` variable automatically.

## 4. Changing Border Radius

Shadcn/UI components use a CSS variable for rounded corners. Edit this in `globals.css`:
```css
:root {
  --radius: 0.5rem; /* Change to 0 for sharp corners, or 1rem for pill shapes */
}
```

## 5. Shadcn/UI Component Inheritance

All components in `src/components/ui` are designed to inherit from the root variables (`--primary`, `--muted`, `--accent`, etc.), which in turn reference the brand colors.

## 6. Dark Mode (Phase 2)

Dark mode is planned for Phase 2. It will involve adding a `.dark` class block in `globals.css` that redefines the surface and brand variables using darker lightness (`l`) values in `oklch()`.
