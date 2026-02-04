import React, { useState } from 'react';
import { Globe } from 'lucide-react';
import { useStore } from '../store/useStore';

import type { SearchEngine } from '../types';

const ENGINES: Record<SearchEngine, { url: string; icon: React.ReactNode; placeholder: string }> = {
    google: { url: 'https://www.google.com/search?q=', icon: <Globe size={20} />, placeholder: 'Search Google...' },
    bing: { url: 'https://www.bing.com/search?ensearch=1&setmkt=en-us&setlang=en-us&q=', icon: <Globe size={20} />, placeholder: 'Search Bing...' },
    bing_cn: { url: 'https://cn.bing.com/search?setmkt=zh-CN&setlang=zh-CN&q=', icon: <Globe size={20} />, placeholder: 'Search Bing CN...' },
};

export const SearchBar: React.FC = () => {
    const { config, setConfig } = useStore();
    const [query, setQuery] = useState('');
    const activeEngine: SearchEngine = ENGINES[config.engine] ? config.engine : 'google';

    const activeEngineConfig = ENGINES[activeEngine] || ENGINES.google;

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        const engineConfig = activeEngineConfig;
        const searchUrl = engineConfig.url + encodeURIComponent(query);

        if (typeof chrome !== 'undefined' && chrome.tabs) {
            chrome.tabs.create({ url: searchUrl });
        } else {
            window.open(searchUrl, '_blank');
        }
        setQuery('');
    };

    const cycleEngine = () => {
        const engines = Object.keys(ENGINES) as SearchEngine[];
        const currentIndex = engines.indexOf(activeEngine);
        const nextIndex = (currentIndex + 1) % engines.length;
        const nextEngine = engines[nextIndex];
        setConfig({ engine: nextEngine });
    };

    const searchAll = () => {
        if (!query.trim()) return;
        Object.values(ENGINES).forEach(engine => {
            const url = engine.url + encodeURIComponent(query);
            if (typeof chrome !== 'undefined' && chrome.tabs) {
                chrome.tabs.create({ url });
            } else {
                window.open(url, '_blank');
            }
        });
        setQuery('');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Tab' && !e.shiftKey) {
            e.preventDefault();
            cycleEngine();
        } else if (e.key === 'Enter' && e.shiftKey) {
            e.preventDefault();
            searchAll();
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto relative z-10 transition-all duration-300 focus-within:scale-[1.01] focus-within:shadow-[0_0_30px_rgba(59,130,246,0.15)] rounded-2xl">
            <form onSubmit={handleSearch} className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10 text-blue-500 opacity-80 group-focus-within:opacity-100 transition-all">
                    {activeEngineConfig.icon}
                </div>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={activeEngineConfig.placeholder}
                    className="w-full pl-12 pr-4 py-4 rounded-2xl glass-panel text-lg focus:ring-2 focus:ring-blue-500/50 outline-none transition-all placeholder-gray-500 text-gray-800 dark:text-white"
                    autoFocus
                />
                <div className="absolute inset-y-0 right-4 flex items-center">
                    <span className="text-[10px] text-gray-400 px-2 py-1 rounded border border-gray-300 dark:border-gray-700 hidden group-focus-within:block font-medium">
                        TAB to switch
                    </span>
                </div>
            </form>
        </div>
    );
};
