# Agent Guidelines for MyNav

## Build & Development Commands

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production (runs TypeScript check then builds)
- `npm run lint` - Run ESLint on codebase
- `npm run preview` - Preview production build locally

**Note:** This project does not currently have tests configured.

## Project Overview

MyNav is a Chrome extension providing a customizable navigation dashboard with:
- Search bar supporting multiple engines
- Group-based link management with drag-and-drop
- Dark/light theme support
- Wallpaper customization
- Data persistence via Chrome Storage API

## Tech Stack

- **Build:** Vite with @crxjs/vite-plugin for Chrome extension
- **Framework:** React 19 using functional components and hooks
- **State:** Zustand store with TypeScript
- **Styling:** Tailwind CSS with clsx for conditional classes
- **Drag & Drop:** @dnd-kit for sortable lists
- **TypeScript:** Strict mode enabled with no emission

## Code Style Guidelines

### Import Order
1. React imports first
2. External libraries (@dnd-kit, lucide-react, etc.)
3. Type imports (separate line)
4. Local components
5. Store/hooks
6. Utilities (clsx)
7. Stylesheets last

```tsx
import { useEffect, useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { useSortable } from '@dnd-kit/sortable'
import type { NavItem } from '../types'
import { LinkItem } from './LinkItem'
import { useStore } from '../store/useStore'
import clsx from 'clsx'
import './index.css'
```

### Component Structure
- Define props interface above component
- Use `React.FC<PropsType>` or explicit type annotation
- State and hooks at top of function body
- Refs follow state initialization
- Event handlers come next
- Helper functions after handlers
- Early returns for conditional rendering
- JSX return at end

```tsx
interface ComponentProps {
  data: Data
}

export const Component: React.FC<ComponentProps> = ({ data }) => {
  const [state, setState] = useState(initialValue)
  const ref = useRef<HTMLDivElement>(null)
  const { action } = useStore()

  const handleEvent = () => { ... }

  const helperFunction = () => { ... }

  if (!data) return null

  return <div>...</div>
}
```

### Naming Conventions
- **Components:** PascalCase (`LinkItem`, `SearchBar`)
- **Functions/Variables:** camelCase (`handleClick`, `isLoading`)
- **Constants:** UPPER_SNAKE_CASE (`DEFAULT_CONFIG`, `ENGINES`)
- **Interfaces/Types:** PascalCase with descriptive suffixes (`AppState`, `SearchEngine`)
- **Event Handlers:** Prefix with `handle` (`handleSubmit`, `handleKeyDown`)
- **State Setters:** Prefix with `set` (`setIsOpen`, `setQuery`)
- **Refs:** Use descriptive name with `...Ref` suffix (`menuRef`, `inputRef`)

### TypeScript Guidelines
- All components must have typed props
- Use `interface` for object shapes, `type` for union types
- Avoid `any` - use proper typing or `unknown`
- Use `Omit<T, 'prop'>` for excluding required properties
- Type imports should use `import type { }` syntax where possible
- Strict mode enforces: noUnusedLocals, noUnusedParameters, noFallthroughCasesInSwitch

### State Management (Zustand)
- Define store interface extending state type with action methods
- Actions use immutable updates with spread operator
- Store actions handle Chrome storage synchronization
- Use store selectors in components for subscription optimization

```ts
interface Store extends AppState {
  setConfig: (config: Partial<AppConfig>) => void
}

export const useStore = create<Store>((set) => ({
  config: DEFAULT_CONFIG,
  setConfig: (newConfig) => set((state) => ({
    config: { ...state.config, ...newConfig }
  })),
}))
```

### Styling
- Use Tailwind utility classes directly in className
- Use `clsx()` for conditional classes
- Dark mode uses `dark:` prefix
- Common custom classes: `glass` (for glassmorphism), `glass-panel`
- Maintain consistent spacing pattern: p-4, gap-4, etc.
- Use `aspect-square` for equal-width/height elements
- Use `min-w-0` and `truncate` for text overflow handling

### Event Handling
- Use `React.FormEvent` for form handlers
- Use `React.MouseEvent` for click handlers
- Use `React.KeyboardEvent` for keyboard handlers
- Always prevent default for custom form submissions
- Stop propagation for nested clickable elements
- Confirm destructive actions with `confirm()` dialog
- Use `window.open(url, '_blank')` for external links

### Refs and Imperative Actions
- Use `useRef<T>()` with proper TypeScript typing
- Focus refs in `useEffect` when toggling edit mode
- Clean up event listeners in useEffect return
- Check `ref.current` before accessing properties

### Modal Patterns
- Use boolean state for modal open/close
- Pass `onClose: () => void` callback to modal
- Use conditional rendering for modal overlay
- Position modals absolutely in parent container

### Drag and Drop (@dnd-kit)
- Use `useSortable` hook for draggable items
- Set `data` prop with type info and payload
- Configure `PointerSensor` with distance constraint to prevent accidental drags
- Use `closestCorners` for collision detection
- Provide `DragOverlay` for visual feedback during drag
- Use `arrayMove` from @dnd-kit/sortable for list reordering

### File Organization
- `src/components/` - React components (one per file)
- `src/store/` - Zustand store definitions
- `src/types.ts` - Shared type definitions and interfaces
- `src/main.tsx` - Application entry point
- `src/index.css` - Global CSS and custom classes

### Additional Rules
- Add comments only to clarify complex logic (avoid obvious comments)
- Use descriptive variable names over comments
- Prefer early returns over nested conditionals
- Use optional chaining for null-safe property access
- Chrome API calls must check typeof/availability
- Use `crypto.randomUUID()` for generating IDs
- Use `rel="noopener noreferrer"` on external link anchors
- Double-click to edit pattern: `onDoubleClick` + edit state + focus ref
