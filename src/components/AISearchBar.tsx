import React, { useState } from 'react';
import { Brain } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { AISearchEngine } from '../types';

const AI_ENGINES: Record<AISearchEngine, { url: string; icon: React.ReactNode; placeholder: string; color: string }> = {
    chatgpt: {
        url: 'https://chatgpt.com/?q=',
        icon: <Brain size={20} />,
        placeholder: 'Ask ChatGPT...',
        color: 'text-purple-500'
    },
    gemini: {
        url: 'https://gemini.google.com/app?q=',
        icon: <Brain size={20} />,
        placeholder: 'Ask Gemini...',
        color: 'text-purple-500'
    },
    claude: {
        url: 'https://claude.ai/new?q=',
        icon: <Brain size={20} />,
        placeholder: 'Ask Claude...',
        color: 'text-purple-500'
    },
};

export const AISearchBar: React.FC = () => {
    const { config, setConfig } = useStore();
    const [query, setQuery] = useState('');
    const activeEngine: AISearchEngine = config.aiEngine && AI_ENGINES[config.aiEngine]
        ? config.aiEngine
        : 'chatgpt';

    const activeEngineConfig = AI_ENGINES[activeEngine] || AI_ENGINES.chatgpt;

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        const engineConfig = activeEngineConfig;
        let searchUrl = engineConfig.url;

        // If it's a direct search URL (with ?q= or ?prompt=), append query
        // If it's a direct search URL (with ?q= or ?prompt=), append query
        if (searchUrl.includes('?')) {
            searchUrl += encodeURIComponent(query);
        }

        if (typeof chrome !== 'undefined' && chrome.tabs) {
            chrome.tabs.create({ url: searchUrl });
        } else {
            window.open(searchUrl, '_blank');
        }
        setQuery('');
    };

    const cycleEngine = () => {
        const engines = Object.keys(AI_ENGINES) as AISearchEngine[];
        const currentIndex = engines.indexOf(activeEngine);
        const nextIndex = (currentIndex + 1) % engines.length;
        const nextEngine = engines[nextIndex];
        setConfig({ aiEngine: nextEngine });
    };

    const searchAll = () => {
        if (!query.trim()) return;
        Object.values(AI_ENGINES).forEach(engine => {
            let url = engine.url;
            if (url.includes('?')) {
                url += encodeURIComponent(query);
            }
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
        <div className="w-full max-w-2xl mx-auto relative z-10 transition-all duration-300 focus-within:scale-[1.01] focus-within:shadow-[0_0_30px_rgba(168,85,247,0.15)] rounded-2xl">
            <form onSubmit={handleSearch} className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10 text-purple-500 opacity-80 group-focus-within:opacity-100 transition-all">
                    {activeEngineConfig.icon}
                </div>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={activeEngineConfig.placeholder}
                    className="w-full pl-12 pr-4 py-4 rounded-2xl glass-panel text-lg focus:ring-2 focus:ring-purple-500/50 outline-none transition-all placeholder-gray-500 text-gray-800 dark:text-white"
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
