import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Check } from 'lucide-react';
import type { NavItem } from '../types';
import { useStore } from '../store/useStore';

interface LinkModalProps {
    groupId: string;
    onClose: () => void;
    mode: 'add' | 'edit';
    initialData?: NavItem;
}

export const LinkModal: React.FC<LinkModalProps> = ({ groupId, onClose, mode, initialData }) => {
    const { addLink, updateLink } = useStore();
    const [title, setTitle] = useState(initialData?.title || '');
    const [url, setUrl] = useState(initialData?.url || '');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!url.trim()) return;

        // Auto-format URL if missing protocol
        let formattedUrl = url.trim();
        if (!/^https?:\/\//i.test(formattedUrl)) {
            formattedUrl = `https://${formattedUrl}`;
        }

        let parsedUrl: URL;
        try {
            parsedUrl = new URL(formattedUrl);
        } catch {
            alert('Please enter a valid URL.');
            return;
        }

        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
            alert('Only http and https URLs are supported.');
            return;
        }

        // Use title or domain as fallback
        const finalTitle = title.trim() || parsedUrl.hostname;
        const icon = `https://www.google.com/s2/favicons?sz=64&domain=${parsedUrl.hostname}`;

        if (mode === 'add') {
            addLink(groupId, {
                title: finalTitle,
                url: formattedUrl,
                icon
            });
        } else if (mode === 'edit' && initialData) {
            updateLink(groupId, initialData.id, {
                title: finalTitle,
                url: formattedUrl,
                icon
            });
        }

        onClose();
    };

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
                <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                        {mode === 'add' ? 'Add Link' : 'Edit Link'}
                    </h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="My Example Site"
                            className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">URL</label>
                        <input
                            ref={inputRef}
                            type="text"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="example.com"
                            className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            className="w-full flex items-center justify-center py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                        >
                            <Check size={18} className="mr-2" />
                            {mode === 'add' ? 'Add Link' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
};

