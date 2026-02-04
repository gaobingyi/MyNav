import React, { useState } from 'react';
import { Languages } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { TranslateEngine } from '../types';

const TRANSLATE_ENGINES: Record<TranslateEngine, { url: string; icon: React.ReactNode; placeholder: string; color: string; label: string }> = {
    google: {
        url: 'https://translate.google.com/?sl=auto&tl=zh-CN&text=',
        icon: <Languages size={20} />,
        placeholder: 'Google Translate...',
        color: 'text-orange-500',
        label: 'Google'
    },
    bing: {
        url: 'https://www.bing.com/translator/?text=',
        icon: <Languages size={20} />,
        placeholder: 'Bing Translator...',
        color: 'text-orange-500',
        label: 'Bing'
    },
    baidu: {
        url: 'https://fanyi.baidu.com/#auto/zh/',
        icon: <Languages size={20} />,
        placeholder: 'Baidu Fanyi...',
        color: 'text-orange-500',
        label: 'Baidu'
    },
};

export const TranslateSearchBar: React.FC = () => {
    const { config, setConfig } = useStore();
    const [query, setQuery] = useState('');
    const activeEngine: TranslateEngine = config.translateEngine && TRANSLATE_ENGINES[config.translateEngine]
        ? config.translateEngine
        : 'google';

    const activeEngineConfig = TRANSLATE_ENGINES[activeEngine] || TRANSLATE_ENGINES.google;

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
        const engines = Object.keys(TRANSLATE_ENGINES) as TranslateEngine[];
        const currentIndex = engines.indexOf(activeEngine);
        const nextIndex = (currentIndex + 1) % engines.length;
        const nextEngine = engines[nextIndex];
        setConfig({ translateEngine: nextEngine });
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Tab' && !e.shiftKey) {
            e.preventDefault();
            cycleEngine();
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto relative z-10 transition-all duration-300 focus-within:scale-[1.01] focus-within:shadow-[0_0_30px_rgba(249,115,22,0.15)] rounded-2xl">
            <form onSubmit={handleSearch} className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10 text-orange-500 opacity-80 group-focus-within:opacity-100 transition-all">
                    {activeEngineConfig.icon}
                </div>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={activeEngineConfig.placeholder}
                    className="w-full pl-12 pr-4 py-4 rounded-2xl glass-panel text-lg focus:ring-2 focus:ring-orange-500/50 outline-none transition-all placeholder-gray-500 text-gray-800 dark:text-white"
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
