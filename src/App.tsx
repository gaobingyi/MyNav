import { useEffect, useState } from 'react';
import { DndContext, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { DragStartEvent, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { Settings, Plus, Mail } from 'lucide-react';
import type { NavItem, Group as GroupType } from './types';
import { AISearchBar } from './components/AISearchBar';
import { Group } from './components/Group';
import { NotesPanel } from './components/NotesPanel';
import { SearchBar } from './components/SearchBar';
import { SettingsPanel } from './components/SettingsPanel';
import { TranslateSearchBar } from './components/TranslateSearchBar';
import { useStore } from './store/useStore';
import clsx from 'clsx';
import './index.css';

function App() {
  const config = useStore((state) => state.config);
  const groups = useStore((state) => state.groups);
  const loadFromStorage = useStore((state) => state.loadFromStorage);
  const addGroup = useStore((state) => state.addGroup);
  const reorderGroups = useStore((state) => state.reorderGroups);
  const moveLink = useStore((state) => state.moveLink);
  const reorderLinks = useStore((state) => state.reorderLinks);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeItem, setActiveItem] = useState<NavItem | GroupType | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  useEffect(() => {
    const isDark = config.theme === 'dark' || (config.theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const hasDarkClass = document.documentElement.classList.contains('dark');

    if (isDark && !hasDarkClass) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.backgroundColor = '#121212';
    } else if (!isDark && hasDarkClass) {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.backgroundColor = '#f9fafb';
    }
  }, [config.theme]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);

    if (active.data.current?.type === 'GROUP') {
      setActiveItem(active.data.current.group);
    } else if (active.data.current?.type === 'LINK') {
      setActiveItem(active.data.current.item);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveItem(null);

    if (!over) return;

    const activeType = active.data.current?.type;

    if (activeType === 'GROUP') {
      if (active.id !== over.id) {
        const oldIndex = groups.findIndex((g) => g.id === active.id);
        const newIndex = groups.findIndex((g) => g.id === over.id);
        reorderGroups(arrayMove(groups, oldIndex, newIndex));
      }
    } else if (activeType === 'LINK') {
      const activeGroupId = active.data.current?.groupId;


      // Find the group of the over item if it's a link
      const overGroup = over.data.current?.type === 'LINK'
        ? groups.find(g => g.items.some(i => i.id === over.id))
        : groups.find(g => g.id === over.id);

      if (!activeGroupId || !overGroup) return;

      if (activeGroupId === overGroup.id) {
        if (over.data.current?.type !== 'LINK') return;
        // Reordering within same group
        const group = groups.find(g => g.id === activeGroupId);
        if (group) {
          const oldIndex = group.items.findIndex(i => i.id === active.id);
          const newIndex = group.items.findIndex(i => i.id === over.id);
          if (oldIndex !== newIndex) {
            reorderLinks(activeGroupId, arrayMove(group.items, oldIndex, newIndex));
          }
        }
      } else {
        // Moving to different group
        // For now, just appending or inserting. `moveLink` needs index.
        // If dropping on a group, append. If dropping on a link, insert at that index.
        let newIndex = overGroup.items.length;
        if (over.data.current?.type === 'LINK') {
          newIndex = overGroup.items.findIndex(i => i.id === over.id);
        }

        moveLink(activeGroupId, overGroup.id, active.id as string, newIndex);
      }
    }
  };

  const handleAddGroup = () => {
    const title = prompt('Enter Group Title:');
    if (title) addGroup(title);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="min-h-screen w-full relative overflow-hidden flex flex-col items-center py-16 sm:py-20 px-4 sm:px-8">
        {/* Warning: using style prop for dynamic background if needed, but here using classes */}
        <div className={clsx(
          "absolute inset-0 -z-10",
          !config.wallpaper && "bg-gray-50 dark:bg-[#121212]"
        )}
          style={{
            background: config.wallpaper
              ? (config.wallpaper.startsWith('#') ? config.wallpaper : `url(${config.wallpaper}) center/cover no-repeat`)
              : undefined
          }}
        />
        {/* Overlay for better readability if image */}
        {config.wallpaper && !config.wallpaper.startsWith('#') && (
          <div className="absolute inset-0 -z-10 bg-white/30 dark:bg-black/40 backdrop-blur-3xl" />
        )}
        <div className="fixed top-4 left-4 z-20">
          <NotesPanel />
        </div>

        <div className="fixed top-4 right-4 z-20 flex flex-col sm:flex-row items-end sm:items-center gap-2 sm:gap-3">
          <a
            href="https://mail.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="glass flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-white/40 transition-all text-sm font-medium"
          >
            <Mail size={18} />
            <span className="hidden sm:inline">Gmail</span>
          </a>
          <a
            href="https://mail.qq.com"
            target="_blank"
            rel="noopener noreferrer"
            className="glass flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-white/40 transition-all text-sm font-medium"
          >
            <Mail size={18} />
            <span className="hidden sm:inline">QQ Mail</span>
          </a>
        </div>

        <div className="w-full flex flex-col gap-6 mb-12">
          <SearchBar />
          <AISearchBar />
          <TranslateSearchBar />
        </div>

        <div className="w-full max-w-6xl">
          <SortableContext items={groups.map(g => g.id)} strategy={horizontalListSortingStrategy}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {groups.map((group) => (
                <Group key={group.id} group={group} />
              ))}
              <button
                onClick={handleAddGroup}
                className="glass-panel p-8 rounded-3xl flex flex-col items-center justify-center gap-3 text-gray-400 dark:text-gray-500 hover:text-blue-500 dark:hover:text-blue-400 hover:scale-[1.02] transition-all min-h-[160px] group border border-transparent hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/10"
              >
                <div className="w-12 h-12 rounded-full bg-white/50 dark:bg-white/5 flex items-center justify-center group-hover:bg-blue-500/10 group-hover:text-blue-500 transition-colors">
                  <Plus size={24} />
                </div>
                <span className="font-medium">Add Group</span>
              </button>
            </div>
          </SortableContext>
        </div>

        <button
          onClick={() => setIsSettingsOpen(true)}
          aria-label="Open settings"
          className="fixed bottom-8 right-8 p-3 rounded-full glass hover:bg-white/40 transition-colors text-gray-700 dark:text-gray-200"
        >
          <Settings size={24} />
        </button>

        {isSettingsOpen && <SettingsPanel onClose={() => setIsSettingsOpen(false)} />}

        <DragOverlay>
          {activeId ? (
            activeItem && 'title' in activeItem && 'items' in activeItem ? (
              <div className="opacity-80 rotate-2 cursor-grabbing">
                {/* Simplified Group Preview */}
                <div className="glass p-4 rounded-2xl w-[300px] h-[150px] flex items-center justify-center">
                  <h2 className="text-xl font-bold">{activeItem.title}</h2>
                </div>
              </div>
            ) : (
              <div className="opacity-80 rotate-2 cursor-grabbing">
                {/* Simplified Link Preview */}
                <div className="flex flex-col items-center justify-center p-4 bg-white rounded-xl shadow-xl w-24 h-24">
                  <span className="font-medium">{(activeItem as NavItem)?.title}</span>
                </div>
              </div>
            )
          ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
}

export default App;
