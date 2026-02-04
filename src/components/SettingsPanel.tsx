import React, { useRef } from 'react';
import { X, Upload, Download, Moon, Sun, Monitor, Search, Image, Database, Globe, Brain, Languages } from 'lucide-react';
import type { SearchEngine, TranslateEngine, AISearchEngine, AppConfig } from '../types';
import { useStore } from '../store/useStore';

interface SettingsPanelProps {
    onClose: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ onClose }) => {
    const config = useStore((state) => state.config);
    const setConfig = useStore((state) => state.setConfig);
    const groups = useStore((state) => state.groups);
    const notes = useStore((state) => state.notes);
    const loadFromStorage = useStore((state) => state.loadFromStorage);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleExport = () => {
        const data = { version: '1.0.0', config, groups, notes };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'mynav-backup.json';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target?.result as string);
                if (data.config && data.groups) {
                    if (typeof chrome !== 'undefined' && chrome.storage) {
                        chrome.storage.sync.set({ config: data.config, groups: data.groups, notes: data.notes || [] }, () => {
                            loadFromStorage();
                            alert('Import successful!');
                            onClose();
                        });
                    } else {
                        useStore.setState({ config: data.config, groups: data.groups, notes: data.notes || [] });
                        alert('Import loaded (dev mode)');
                        onClose();
                    }
                } else {
                    alert('Invalid backup file');
                }
            } catch {
                alert('Failed to parse file');
            }
        };
        reader.readAsText(file);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-4xl bg-[#f9fafb] dark:bg-[#121212] rounded-3xl shadow-2xl overflow-hidden animate-scale-in flex flex-col h-[85vh] border border-white/20 dark:border-white/10">
                {/* Header */}
                <div className="px-8 py-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between bg-white/50 dark:bg-white/5 backdrop-blur-md sticky top-0 z-10">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Customize your new tab experience</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        {/* Appearance Section */}
                        <div className="md:col-span-2">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                <Monitor size={20} className="text-blue-500" />
                                Appearance
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Theme Card */}
                                <div className="bg-white dark:bg-gray-900/50 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4 block">Theme Mode</label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {(['light', 'dark', 'auto'] as const).map((t) => (
                                            <button
                                                key={t}
                                                onClick={() => {
                                                    const updates: Partial<AppConfig> = { theme: t };
                                                    if (config.wallpaper === '#f3f4f6') updates.wallpaper = '';
                                                    setConfig(updates);
                                                }}
                                                className={`flex flex-col items-center justify-center py-3 px-2 rounded-xl border-2 transition-all ${config.theme === t
                                                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                                                    : 'border-transparent bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'
                                                    }`}
                                            >
                                                {t === 'light' && <Sun size={20} className="mb-2" />}
                                                {t === 'dark' && <Moon size={20} className="mb-2" />}
                                                {t === 'auto' && <Monitor size={20} className="mb-2" />}
                                                <span className="text-xs font-medium capitalize">{t}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Wallpaper Card */}
                                <div className="bg-white dark:bg-gray-900/50 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4 block flex items-center gap-2">
                                        <Image size={16} /> Wallpaper URL
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={config.wallpaper}
                                            onChange={(e) => setConfig({ wallpaper: e.target.value })}
                                            placeholder="https://source.unsplash.com/random"
                                            className="w-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-200 outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                                        />
                                        {config.wallpaper && (
                                            <button
                                                onClick={() => setConfig({ wallpaper: '' })}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1"
                                            >
                                                <X size={16} />
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-500 mt-2">Overrides theme background. Use #hex for solid color.</p>
                                </div>
                            </div>
                        </div>

                        {/* Search Engines Section */}
                        <div className="md:col-span-2">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                <Search size={20} className="text-purple-500" />
                                Search Configuration
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Main Search */}
                                <div className="bg-white dark:bg-gray-900/50 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 block flex items-center gap-2">
                                        <Globe size={16} /> Default Search
                                    </label>
                                    <select
                                        value={config.engine}
                                        onChange={(e) => setConfig({ engine: e.target.value as SearchEngine })}
                                        className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-200 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                    >
                                        <option value="google">Google</option>
                                        <option value="bing">Bing Global</option>
                                        <option value="bing_cn">Bing CN</option>
                                    </select>
                                </div>

                                {/* AI Search */}
                                <div className="bg-white dark:bg-gray-900/50 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 block flex items-center gap-2">
                                        <Brain size={16} /> AI Assistant
                                    </label>
                                    <select
                                        value={config.aiEngine}
                                        onChange={(e) => setConfig({ aiEngine: e.target.value as AISearchEngine })}
                                        className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-200 outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
                                    >
                                        <option value="chatgpt">ChatGPT</option>
                                        <option value="gemini">Gemini</option>
                                        <option value="claude">Claude</option>
                                    </select>
                                </div>

                                {/* Translate */}
                                <div className="bg-white dark:bg-gray-900/50 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 block flex items-center gap-2">
                                        <Languages size={16} /> Translator
                                    </label>
                                    <select
                                        value={config.translateEngine}
                                        onChange={(e) => setConfig({ translateEngine: e.target.value as TranslateEngine })}
                                        className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-200 outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer"
                                    >
                                        <option value="google">Google Translate</option>
                                        <option value="bing">Bing Translator</option>
                                        <option value="baidu">Baidu Fanyi</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Data Management Section */}
                        <div className="md:col-span-2">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                <Database size={20} className="text-emerald-500" />
                                Data & Backup
                            </h3>
                            <div className="bg-white dark:bg-gray-900/50 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                    <p>Backup all your settings and groups to a local JSON file.</p>
                                </div>
                                <div className="flex gap-3 w-full md:w-auto">
                                    <button
                                        onClick={handleExport}
                                        className="flex-1 md:flex-none flex items-center justify-center px-6 py-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-xl transition-colors font-medium text-sm"
                                    >
                                        <Download size={18} className="mr-2" />
                                        Export Data
                                    </button>
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="flex-1 md:flex-none flex items-center justify-center px-6 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl transition-colors font-medium text-sm"
                                    >
                                        <Upload size={18} className="mr-2" />
                                        Import Data
                                    </button>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleImport}
                                        accept=".json"
                                        className="hidden"
                                    />
                                </div>
                            </div>
                        </div>

                    </div>

                    <div className="mt-8 text-center text-xs text-gray-400">
                        MyNav v1.0.0 - Designed with <span className="text-red-400">&lt;3</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

