# MyNav

MyNav is a Chrome new-tab extension that turns your start page into a clean, customizable dashboard. It supports multiple search engines, draggable link groups, quick notes, theme and wallpaper personalization, and JSON backup/import.

## Highlights
- Multi-engine search: standard web search, AI assistants, and translation
- Drag-and-drop groups and links with reordering and cross-group moves
- Notes panel for quick snippets with inline editing
- Theme (light/dark/auto) + wallpaper (URL or hex color)
- Data persistence via Chrome Storage Sync

## Tech Stack
- Vite + @crxjs/vite-plugin (MV3 extension build)
- React 19 (functional components, hooks)
- Zustand (state and storage sync)
- Tailwind CSS + clsx
- @dnd-kit (sortable drag-and-drop)
- Playwright (E2E)

## Project Structure
```
public/
  theme-init.js          # Early theme boot to avoid FOUC under MV3 CSP
src/
  components/            # UI components (search bars, groups, modals, settings)
  store/                 # Zustand store + storage sync
  types.ts               # Shared types
  index.css              # Tailwind and global styles
  main.tsx               # App entry
  App.tsx                # Main UI layout
manifest.json            # MV3 extension manifest
playwright.config.ts     # E2E config (Chromium, preview server)
```

## Features
### Search
- Main web search (Google, Bing, Bing CN)
- AI search (ChatGPT, Gemini, Claude)
- Translation search (Google, Bing, Baidu)
- Keyboard shortcuts: `Tab` to cycle engines, `Shift+Enter` for ¡°search all¡± (web + AI)

### Links & Groups
- Add groups and links
- Drag to reorder within a group
- Drag links across groups
- Inline group title editing (double?click)

### Notes
- Toggleable notes panel on the top?left
- Create, edit, delete notes with confirmation
- Notes persisted in Chrome Storage Sync and included in backup

### Appearance
- Theme: light / dark / auto
- Wallpaper: URL or hex color
- `public/theme-init.js` runs before React to avoid dark?mode flicker

### Backup & Import
- Export JSON backup from Settings
- Import JSON backup (config + groups + notes)

## Development

```bash
npm install
npm run dev
```

### Build
```bash
npm run build
```

### Lint
```bash
npm run lint
```

### E2E (Playwright)
```bash
npm run test:e2e
npm run test:e2e:ui
```

Notes:
- E2E uses `npm run preview` on `http://127.0.0.1:4173`
- Chromium only

## Data Model (simplified)
```ts
interface AppState {
  version: string;
  config: {
    theme: 'light' | 'dark' | 'auto';
    wallpaper: string; // URL or hex color
    engine: 'google' | 'bing' | 'bing_cn';
    aiEngine: 'chatgpt' | 'gemini' | 'claude';
    translateEngine: 'google' | 'bing' | 'baidu';
  };
  groups: Array<{
    id: string;
    title: string;
    isCollapsed: boolean;
    items: Array<{
      id: string;
      url: string;
      title: string;
      icon: string; // favicon URL
    }>;
  }>;
  notes: Array<{
    id: string;
    title: string;
    content: string;
    createdAt: number;
  }>;
}
```

## Recent Changes (Feb 4, 2026)
- Fix dark-mode FOUC by moving theme init to `public/theme-init.js`
- Restore mail buttons to `fixed top-4 right-4`, notes to top-left
- Backup/import includes notes
- Link modal validates URL with http/https restriction
- Notes delete requires confirmation
- Settings footer text repaired
- Render optimization via Zustand selectors
- Mobile spacing adjustments
- Added Playwright E2E tests

## License
Private project.
