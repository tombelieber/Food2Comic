import React from 'react';
import type { SavedComic } from '../types';
import { TrashIcon } from './icons/TrashIcon';

interface HistoryPanelProps {
    savedComics: SavedComic[];
    onSelectComic: (comic: SavedComic) => void;
    onDeleteComic: (comicId: string) => void;
    onCreateNew: () => void;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ savedComics, onSelectComic, onDeleteComic, onCreateNew }) => {
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-amber-800">My Comics Library</h2>
                <button
                    onClick={onCreateNew}
                    className="px-4 py-2 bg-amber-600 text-white font-semibold rounded-full hover:bg-amber-700 transition-colors shadow-sm"
                >
                    Create New
                </button>
            </div>

            {savedComics.length === 0 ? (
                <div className="text-center py-12 bg-stone-50 rounded-lg border border-dashed border-stone-300">
                    <p className="text-stone-500">You haven't created any comics yet.</p>
                    <p className="text-sm text-stone-400 mt-1">Upload a photo to get started!</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {savedComics.map((comic) => (
                        <div key={comic.id} className="group relative border border-stone-200 rounded-lg shadow-sm overflow-hidden">
                            <img 
                                src={comic.panelImages[0]} 
                                alt={comic.comicData.script.title} 
                                className="w-full h-32 object-cover"
                            />
                            <div className="p-2">
                                <h3 className="text-sm font-semibold truncate text-stone-800">{comic.comicData.script.title}</h3>
                                <p className="text-xs text-stone-500">{new Date(comic.createdAt).toLocaleDateString()}</p>
                            </div>
                            
                            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <button
                                    onClick={() => onSelectComic(comic)}
                                    className="px-4 py-2 mb-2 bg-amber-500 text-white text-sm font-bold rounded-full hover:bg-amber-600"
                                >
                                    View
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteComic(comic.id);
                                    }}
                                    className="p-2 text-white hover:text-red-400"
                                    aria-label="Delete comic"
                                >
                                    <TrashIcon className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default HistoryPanel;