export type Theme = 'light' | 'dark' | 'auto';
export type SearchEngine = 'google' | 'bing' | 'bing_cn';
export type TranslateEngine = 'google' | 'bing' | 'baidu';

export interface NavItem {
    id: string;
    url: string;
    title: string;
    icon: string; // URL to favicon or image
}

export interface Group {
    id: string;
    title: string;
    isCollapsed: boolean;
    items: NavItem[];
}

export type AISearchEngine = 'chatgpt' | 'gemini' | 'claude';

export interface AppConfig {
    theme: Theme;
    wallpaper: string; // URL or hex color
    engine: SearchEngine;
    aiEngine: AISearchEngine;
    translateEngine: TranslateEngine;
}

export interface Note {
    id: string;
    title: string;
    content: string;
    createdAt: number;
}

export interface AppState {
    version: string;
    config: AppConfig;
    groups: Group[];
    notes: Note[];
}
