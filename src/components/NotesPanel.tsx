import React, { useState, useEffect, useRef } from 'react';
import { StickyNote, Plus, Trash2 } from 'lucide-react';
import type { Note } from '../types';
import { useStore } from '../store/useStore';
import clsx from 'clsx';

interface NoteItemProps {
    note: Note;
    updateNote: (id: string, updates: Partial<Note>) => void;
    deleteNote: (id: string) => void;
}

const NoteItem: React.FC<NoteItemProps> = ({ note, updateNote, deleteNote }) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const adjustHeight = () => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = `${textarea.scrollHeight}px`;
        }
    };

    useEffect(() => {
        adjustHeight();
    }, [note.content]);

    const handleDelete = () => {
        if (confirm('Delete this note?')) {
            deleteNote(note.id);
        }
    };

    return (
        <div className="group p-4 rounded-2xl glass-panel hover:bg-white/50 dark:hover:bg-white/5 transition-all border border-transparent hover:border-white/40 dark:hover:border-white/10 hover:shadow-md hover:-translate-y-0.5 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex justify-between items-start gap-2 mb-2">
                <input
                    value={note.title}
                    onChange={(e) => updateNote(note.id, { title: e.target.value })}
                    className="bg-transparent border-none outline-none font-bold text-sm w-full truncate text-gray-800 dark:text-gray-100 placeholder:opacity-40"
                    placeholder="Untitled Note"
                />
                <button
                    onClick={handleDelete}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                >
                    <Trash2 size={14} />
                </button>
            </div>
            <textarea
                ref={textareaRef}
                value={note.content}
                onChange={(e) => updateNote(note.id, { content: e.target.value })}
                className="w-full bg-transparent border-none outline-none text-sm resize-none text-gray-600 dark:text-gray-400 min-h-[40px] leading-relaxed overflow-hidden"
                placeholder="Add some details..."
                rows={1}
            />
            <div className="mt-3 text-[10px] text-gray-400 italic flex items-center gap-1.5 opacity-60">
                <div className="w-1 h-1 rounded-full bg-blue-400" />
                {new Date(note.createdAt).toLocaleString()}
            </div>
        </div>
    );
};

export const NotesPanel: React.FC = () => {
    const notes = useStore((state) => state.notes);
    const addNote = useStore((state) => state.addNote);
    const updateNote = useStore((state) => state.updateNote);
    const deleteNote = useStore((state) => state.deleteNote);
    const [userOverrideOpen, setUserOverrideOpen] = useState<boolean | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newContent, setNewContent] = useState('');

    const hasNotes = notes.length > 0;
    const isPanelOpen = userOverrideOpen ?? hasNotes;

    const handleTogglePanel = () => {
        setUserOverrideOpen(!isPanelOpen);
    };

    const handleAddNote = () => {
        addNote({ title: newTitle || 'Untitled', content: newContent });
        setNewTitle('');
        setNewContent('');
        setIsCreating(false);
    };

    return (
        <div className="relative">
            {/* Toggle Button */}
            <button
                onClick={handleTogglePanel}
                className={clsx(
                    "p-3 rounded-xl glass hover:bg-white/40 transition-all text-gray-700 dark:text-gray-200 shadow-sm",
                    isPanelOpen && "bg-white/40 ring-2 ring-blue-500/50"
                )}
                title="Notes"
            >
                <StickyNote size={20} />
            </button>

            {/* Panel */}
            {isPanelOpen && (
                <div className="absolute top-14 left-0 w-80 max-h-[500px] glass-panel rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200 focus-within:ring-2 focus-within:ring-blue-500/10">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between bg-white/10">
                        <h3 className="font-bold flex items-center gap-2">
                            <StickyNote size={18} className="text-blue-500" />
                            Notes
                        </h3>
                        <button
                            onClick={() => setIsCreating(true)}
                            className="p-1 px-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-colors flex items-center gap-1 text-xs font-medium"
                        >
                            <Plus size={14} /> New
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar min-h-[100px]">
                        {isCreating && (
                            <div className="p-4 rounded-xl bg-blue-50/80 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800/50 space-y-3 animate-in slide-in-from-top-2 duration-200 shadow-sm">
                                <input
                                    type="text"
                                    placeholder="Title (optional)"
                                    value={newTitle}
                                    onChange={(e) => setNewTitle(e.target.value)}
                                    className="w-full bg-transparent border-none outline-none font-bold text-sm placeholder-gray-400 focus:placeholder-gray-300 transition-all font-inter"
                                    autoFocus
                                />
                                <textarea
                                    placeholder="Note content..."
                                    value={newContent}
                                    onChange={(e) => setNewContent(e.target.value)}
                                    className="w-full bg-transparent border-none outline-none text-sm resize-none placeholder-gray-400 focus:placeholder-gray-300 transition-all min-h-[100px] leading-relaxed font-inter"
                                />
                                <div className="flex justify-end gap-3 text-xs font-semibold pt-2 border-t border-blue-100 dark:border-blue-800/30">
                                    <button onClick={() => setIsCreating(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 px-2 py-1 transition-colors">Cancel</button>
                                    <button onClick={handleAddNote} className="px-3 py-1 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-all shadow-sm active:scale-95">Save Note</button>
                                </div>
                            </div>
                        )}

                        {notes.length === 0 && !isCreating ? (
                            <div className="py-16 text-center text-gray-400 text-sm">
                                <div className="w-16 h-16 rounded-full bg-gray-50 dark:bg-gray-900/50 flex items-center justify-center mx-auto mb-4 border border-dashed border-gray-200 dark:border-gray-800">
                                    <StickyNote size={24} className="opacity-20" />
                                </div>
                                <p className="font-medium font-inter">No notes yet</p>
                                <p className="text-[10px] mt-1 opacity-60 text-pretty px-8 font-inter">Quickly jot down your ideas or snippets here.</p>
                            </div>
                        ) : (
                            notes.map((note) => (
                                <NoteItem
                                    key={note.id}
                                    note={note}
                                    updateNote={updateNote}
                                    deleteNote={deleteNote}
                                />
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
