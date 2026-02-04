import { create } from 'zustand';
import type { AppState, Group, NavItem, AppConfig, Note, Theme } from '../types';
// using crypto.randomUUID for IDs

// Helper to generate ID
const generateId = () => crypto.randomUUID();

interface Store extends AppState {
    // Actions
    setConfig: (config: Partial<AppConfig>) => void;
    addGroup: (title: string) => void;
    removeGroup: (id: string) => void;
    updateGroup: (id: string, updates: Partial<Group>) => void;
    addLink: (groupId: string, link: Omit<NavItem, 'id'>) => void;
    removeLink: (groupId: string, linkId: string) => void;
    updateLink: (groupId: string, linkId: string, updates: Partial<NavItem>) => void;
    reorderGroups: (groups: Group[]) => void;
    reorderLinks: (groupId: string, items: NavItem[]) => void;
    moveLink: (fromGroupId: string, toGroupId: string, linkId: string, newIndex: number) => void;
    addNote: (note: Omit<Note, 'id' | 'createdAt'>) => void;
    updateNote: (id: string, updates: Partial<Note>) => void;
    deleteNote: (id: string) => void;
    loadFromStorage: () => Promise<void>;
}

const getInitialTheme = (): Theme => {
    try {
        return (localStorage.getItem('theme-hint') as Theme) || 'auto';
    } catch {
        return 'auto';
    }
};

const DEFAULT_CONFIG: AppConfig = {
    theme: getInitialTheme(),
    wallpaper: '', // Default empty (uses theme background)
    engine: 'google',
    aiEngine: 'chatgpt',
    translateEngine: 'google',
};

const DEFAULT_GROUPS: Group[] = [
    {
        id: 'default-group',
        title: 'Favorites',
        isCollapsed: false,
        items: [],
    },
];

export const useStore = create<Store>((set) => ({
    version: '1.0.0',
    config: DEFAULT_CONFIG,
    groups: DEFAULT_GROUPS,
    notes: [],

    setConfig: (newConfig) => {
        set((state) => {
            const updatedConfig = { ...state.config, ...newConfig };
            saveToStorage({ config: updatedConfig });
            return { config: updatedConfig };
        });
    },

    addGroup: (title) => {
        set((state) => {
            const newGroup: Group = {
                id: generateId(),
                title,
                isCollapsed: false,
                items: [],
            };
            const newGroups = [...state.groups, newGroup];
            saveToStorage({ groups: newGroups });
            return { groups: newGroups };
        });
    },

    removeGroup: (id) => {
        set((state) => {
            const newGroups = state.groups.filter((g) => g.id !== id);
            saveToStorage({ groups: newGroups });
            return { groups: newGroups };
        });
    },

    updateGroup: (id, updates) => {
        set((state) => {
            const newGroups = state.groups.map((g) =>
                g.id === id ? { ...g, ...updates } : g
            );
            saveToStorage({ groups: newGroups });
            return { groups: newGroups };
        });
    },

    addLink: (groupId, link) => {
        set((state) => {
            const newGroups = state.groups.map((g) => {
                if (g.id === groupId) {
                    return {
                        ...g,
                        items: [...g.items, { ...link, id: generateId() }],
                    };
                }
                return g;
            });
            saveToStorage({ groups: newGroups });
            return { groups: newGroups };
        });
    },

    removeLink: (groupId, linkId) => {
        set((state) => {
            const newGroups = state.groups.map((g) => {
                if (g.id === groupId) {
                    return {
                        ...g,
                        items: g.items.filter((i) => i.id !== linkId),
                    };
                }
                return g;
            });
            saveToStorage({ groups: newGroups });
            return { groups: newGroups };
        });
    },

    updateLink: (groupId, linkId, updates) => {
        set((state) => {
            const newGroups = state.groups.map((g) => {
                if (g.id === groupId) {
                    return {
                        ...g,
                        items: g.items.map((i) => (i.id === linkId ? { ...i, ...updates } : i)),
                    };
                }
                return g;
            });
            saveToStorage({ groups: newGroups });
            return { groups: newGroups };
        });
    },

    reorderGroups: (groups) => {
        set(() => {
            saveToStorage({ groups });
            return { groups };
        });
    },

    reorderLinks: (groupId, items) => {
        set((state) => {
            const newGroups = state.groups.map((g) =>
                g.id === groupId ? { ...g, items } : g
            );
            saveToStorage({ groups: newGroups });
            return { groups: newGroups };
        });
    },

    moveLink: (fromGroupId, toGroupId, linkId, newIndex) => {
        set((state) => {
            // Implementation for moving links between groups (drag and drop)
            const sourceGroup = state.groups.find(g => g.id === fromGroupId);
            const destGroup = state.groups.find(g => g.id === toGroupId);
            if (!sourceGroup || !destGroup) return {};

            const link = sourceGroup.items.find(i => i.id === linkId);
            if (!link) return {};

            const newSourceItems = sourceGroup.items.filter(i => i.id !== linkId);
            const newDestItems = [...destGroup.items];

            // If moving within same group, verify logic (handled by reorderLinks usually, but dnd-kit might call this)
            // If fromGroupId === toGroupId, use reorderLinks logic or splice
            if (fromGroupId === toGroupId) {
                // Already handled by reorderLinks if we use arrayMove
                return {};
            }

            newDestItems.splice(newIndex, 0, link);

            const newGroups = state.groups.map(g => {
                if (g.id === fromGroupId) return { ...g, items: newSourceItems };
                if (g.id === toGroupId) return { ...g, items: newDestItems };
                return g;
            });

            saveToStorage({ groups: newGroups });
            return { groups: newGroups };
        });
    },

    addNote: (note) => {
        set((state) => {
            const newNote: Note = {
                ...note,
                id: generateId(),
                createdAt: Date.now(),
            };
            const newNotes = [newNote, ...state.notes];
            saveToStorage({ notes: newNotes });
            return { notes: newNotes };
        });
    },

    updateNote: (id, updates) => {
        set((state) => {
            const newNotes = state.notes.map((n) =>
                n.id === id ? { ...n, ...updates } : n
            );
            saveToStorage({ notes: newNotes });
            return { notes: newNotes };
        });
    },

    deleteNote: (id) => {
        set((state) => {
            const newNotes = state.notes.filter((n) => n.id !== id);
            saveToStorage({ notes: newNotes });
            return { notes: newNotes };
        });
    },

    loadFromStorage: async () => {
        if (typeof chrome !== 'undefined' && chrome.storage) {
            const result = await chrome.storage.sync.get(['config', 'groups', 'notes']);
            set((state) => ({
                config: result.config ? { ...state.config, ...result.config } : state.config,
                groups: (result.groups as Group[]) || state.groups,
                notes: (result.notes as Note[]) || state.notes,
            }));
        }
    },
}));

// Helper to save to storage
const saveToStorage = (data: Partial<AppState>) => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.sync.set(data);
    }

    // Theme hint for FOUC prevention (synchronous access)
    if (data.config?.theme) {
        localStorage.setItem('theme-hint', data.config.theme);
    }
};
