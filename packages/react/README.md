# @thinkbuff/figma-react

A React UI component library for creating Figma plugins and widgets.

## Installation

```bash
pnpm add @thinkbuff/figma-react
```

The components are styled with Tailwind CSS v4, which is required as a peer dependency. The theme package ships as a regular dependency — no separate install needed.

```bash
pnpm add tailwindcss @tailwindcss/vite -D
```

## Vite Config

Set up your `vite.config.ts` file with the Tailwind CSS plugin.

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

> **Dev server note**: Keep `@thinkbuff/figma-react` optimizable by Vite (do **not** add it to `optimizeDeps.exclude`). Its transitive dependency `@base-ui/react` pulls in CJS `use-sync-external-store`, which requires Vite's dependency pre-bundling during `dev`. If your app shares a single `react-dom` instance across workspace packages, you can also include `'@thinkbuff/figma-react > react-dom'` in `optimizeDeps.include`.

## CSS Setup

Create a CSS entry file that imports Tailwind and the component library styles. The published `styles.css` includes the theme preflight, all editor themes, utilities, `@custom-variant dark`, and an `@source` directive pointing at the built components, so every utility class the components use is generated in your bundle.

```css
/* styles.css */
@import 'tailwindcss';
@import '@thinkbuff/figma-react/styles.css';
```

If your application manages its own CSS reset and wants to opt out of `@thinkbuff/figma-theme`'s preflight, import `styles-base.css` instead:

```css
/* styles.css (without theme preflight) */
@import 'tailwindcss/theme.css' layer(theme);
@import 'tailwindcss/utilities.css' layer(utilities);
@import '@thinkbuff/figma-react/styles-base.css';
```

Import it once in your main entry:

```ts
// main.ts
import './styles.css';
```

## Theming

The theme is scoped by a class on `html`: `figma-light` (the default when no class is set), `figma-dark`, or `figjam`. `dark:` variants follow `.figma-dark`.

```ts
// e.g. follow the plugin UI theme
document.documentElement.className = 'figma-dark';
```

## Usage

Import components, icons, and utilities from their dedicated subpath exports to keep bundles minimal:

```tsx
import { ActionIcon } from '@thinkbuff/figma-react/action-icon';
import { PlusIcon } from '@thinkbuff/figma-react/icons';
import { Tooltip, TooltipProvider } from '@thinkbuff/figma-react/tooltip';

<TooltipProvider>
  <Tooltip content="Add item">
    <ActionIcon aria-label="Add item">
      <PlusIcon />
    </ActionIcon>
  </Tooltip>
</TooltipProvider>;
```

### Figma Plugin & Base UI Notes

- **`Select.Root` labels**: Pass an `items` map (`{ [value]: label }` or `{ value, label }[]`) to `Select.Root` so `Select.Value` renders human-readable labels instead of raw option values before the popup opens.
- **Inline menus in Figma Desktop**: For lightweight `DropdownMenu` triggers rendered inside scrollable lists in Figma Desktop (Electron), pass `modal={false}` on `DropdownMenu.Root` (and keep sibling overlays positioned, e.g. `relative z-0`). Modal menus toggle `body` overflow and mount a full-viewport `clip-path` backdrop that can blank `position: static` siblings in Figma Desktop.
- **Scrollbars**: Use the theme's `scrollbar-figma` utility (`scrollbar-figma-none` to hide) on scrollable containers instead of Tailwind's `scrollbar-thin`, which emits `scrollbar-width: thin` and disables `::-webkit-scrollbar` styling in Chromium 121+.

## License

[MIT](./LICENSE) — third-party attributions are listed in [NOTICE.md](./NOTICE.md).
