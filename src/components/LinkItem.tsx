import React, { useState, useRef, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { NavItem } from '../types';
import { ExternalLink, Pencil, Trash2, MoreVertical } from 'lucide-react';
import { LinkModal } from './LinkModal';
import { useStore } from '../store/useStore';
import clsx from 'clsx';

interface LinkItemProps {
    item: NavItem;
    groupId: string;
}

export const LinkItem: React.FC<LinkItemProps> = ({ item, groupId }) => {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: item.id,
        data: {
            type: 'LINK',
            item,
            groupId,
        },
    });

    const { removeLink } = useStore();

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };

        if (isMenuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isMenuOpen]);

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setIsMenuOpen(false);
        if (confirm('Delete this link?')) {
            removeLink(groupId, item.id);
        }
    };

    const handleEdit = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setIsMenuOpen(false);
        setIsEditModalOpen(true);
    };

    const toggleMenu = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setIsMenuOpen(!isMenuOpen);
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className={clsx(
                'group relative flex flex-col items-center justify-center w-full aspect-square max-w-[120px] mx-auto p-4 rounded-2xl transition-all duration-300 min-w-0 cursor-grab active:cursor-grabbing',
                'hover:bg-white/60 dark:hover:bg-white/15 hover:scale-105 hover:shadow-lg hover:shadow-black/5 hover:ring-1 hover:ring-white/50 dark:hover:ring-white/10',
                isDragging ? 'opacity-50 scale-95 z-50' : 'opacity-100'
            )}
        >
            <div className="relative w-12 h-12 mb-2 flex-shrink-0 flex items-center justify-center bg-white dark:bg-gray-800 rounded-full shadow-sm group-hover:shadow-md transition-shadow">
                {item.icon ? (
                    <img src={item.icon} alt={item.title} className="w-7 h-7 object-contain rounded-full" />
                ) : (
                    <ExternalLink className="w-6 h-6 text-gray-400" />
                )}
            </div>

            <span className="text-xs font-medium text-gray-700 dark:text-gray-200 truncate w-full text-center pointer-events-none">
                {item.title}
            </span>

            {/* Menu Button */}
            <div className={clsx(
                "absolute top-1 right-1 z-20 transition-opacity",
                isMenuOpen ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            )}>
                <button
                    onClick={toggleMenu}
                    className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400"
                >
                    <MoreVertical size={16} />
                </button>

                {/* Dropdown Menu */}
                {isMenuOpen && (
                    <div
                        ref={menuRef}
                        className="absolute right-0 top-full mt-1 w-32 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden py-1 z-30 animate-in fade-in zoom-in-95 duration-100 origin-top-right"
                    >
                        <button
                            onClick={handleEdit}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                        >
                            <Pencil size={14} />
                            Edit
                        </button>
                        <button
                            onClick={handleDelete}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                            <Trash2 size={14} />
                            Delete
                        </button>
                    </div>
                )}
            </div>

            <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0 z-0 bg-transparent rounded-xl"
                onClick={(e) => {
                    if (isDragging || isMenuOpen) e.preventDefault();
                }}
            />
            {isEditModalOpen && (
                <LinkModal
                    groupId={groupId}
                    onClose={() => setIsEditModalOpen(false)}
                    mode="edit"
                    initialData={item}
                />
            )}
        </div>
    );
};
