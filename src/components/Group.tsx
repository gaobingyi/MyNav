import React, { useState, useRef, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable';
import type { Group as GroupType } from '../types';
import { LinkItem } from './LinkItem';
import { LinkModal } from './LinkModal';
import { useStore } from '../store/useStore';
import { Plus, GripVertical, Trash2 } from 'lucide-react';
import clsx from 'clsx';

interface GroupProps {
    group: GroupType;
}

export const Group: React.FC<GroupProps> = ({ group }) => {
    const [isLinkModalOpen, setIsLinkModalOpen] = React.useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState(group.title);
    const inputRef = useRef<HTMLInputElement>(null);
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: group.id,
        data: {
            type: 'GROUP',
            group,
        },
    });

    const { removeGroup, updateGroup } = useStore();

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    const handleDeleteGroup = () => {
        if (confirm('Delete this group?')) {
            removeGroup(group.id);
        }
    };

    const handleDoubleClick = () => {
        setIsEditing(true);
        setEditTitle(group.title);
    };

    const handleTitleSave = () => {
        if (editTitle.trim()) {
            updateGroup(group.id, { title: editTitle.trim() });
        } else {
            setEditTitle(group.title);
        }
        setIsEditing(false);
    };

    const handleTitleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleTitleSave();
        } else if (e.key === 'Escape') {
            setEditTitle(group.title);
            setIsEditing(false);
        }
    };

    const handleTitleBlur = () => {
        handleTitleSave();
    };

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isEditing]);

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={clsx(
                'glass-panel p-5 rounded-3xl flex flex-col gap-4 min-h-[160px] transition-all duration-300 hover:shadow-xl hover:border-white/60 dark:hover:border-white/20',
                isDragging && 'opacity-50 ring-2 ring-blue-500'
            )}
        >
            <div className="flex items-center justify-between group/header cursor-grab active:cursor-grabbing" {...attributes} {...(isEditing ? {} : listeners)}>
                {isEditing ? (
                    <input
                        ref={inputRef}
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={handleTitleKeyDown}
                        onBlur={handleTitleBlur}
                        className="text-xl font-bold text-gray-700 dark:text-gray-200 px-1 tracking-tight bg-transparent border-none outline-none focus:ring-2 focus:ring-blue-500/50 rounded max-w-[200px]"
                        maxLength={50}
                    />
                ) : (
                    <h2
                        onDoubleClick={handleDoubleClick}
                        className="text-xl font-bold text-gray-700 dark:text-gray-200 px-1 tracking-tight cursor-text select-none"
                        title="Double-click to edit"
                    >
                        {group.title}
                    </h2>
                )}
                <div className="flex gap-1 opacity-0 group-hover/header:opacity-100 transition-opacity">
                    <button onClick={handleDeleteGroup} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500 rounded"><Trash2 size={16} /></button>
                    <GripVertical size={16} className="text-gray-400" />
                </div>
            </div>

            <SortableContext items={group.items.map(i => i.id)} strategy={rectSortingStrategy}>
                <div className="grid grid-cols-3 gap-2">
                    {group.items.map((item) => (
                        <LinkItem key={item.id} item={item} groupId={group.id} />
                    ))}
                    <button
                        onClick={() => setIsLinkModalOpen(true)}
                        className="group flex flex-col items-center justify-center w-full aspect-square max-w-[120px] mx-auto p-4 rounded-2xl border border-gray-200 dark:border-gray-700/50 bg-white/30 dark:bg-white/5 hover:bg-white/50 dark:hover:bg-white/10 hover:border-blue-500/30 transition-all text-gray-400 hover:text-blue-500 overflow-hidden min-w-0"
                    >
                        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-white/50 dark:bg-white/5 rounded-full mb-2 group-hover:scale-110 transition-transform">
                            <Plus size={20} />
                        </div>
                        <span className="text-[10px] font-medium uppercase tracking-wide">Add</span>
                    </button>
                </div>
            </SortableContext>

            {isLinkModalOpen && (
                <LinkModal
                    groupId={group.id}
                    onClose={() => setIsLinkModalOpen(false)}
                    mode="add"
                />
            )}
        </div>
    );
};
