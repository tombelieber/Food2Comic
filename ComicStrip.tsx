import React from 'react';
import type { ComicData } from '../types';
import LoadingSpinner from './LoadingSpinner';
import { PencilIcon } from './icons/PencilIcon';

interface ComicStripProps {
    comicData: ComicData;
    panelImages: string[];
    onEditPanel: (index: number) => void;
}

const ComicStrip: React.FC<ComicStripProps> = ({ comicData, panelImages, onEditPanel }) => {
    const { script } = comicData;

    return (
        <div className="space-y-8">
            <header className="text-center p-4 bg-amber-100 rounded-lg border border-amber-200">
                <h2 className="text-3xl font-bold text-amber-800">{script.title}</h2>
                <p className="text-stone-600 mt-1 italic">A story about {comicData.food_detected}</p>
                 <p className="text-sm text-amber-700 font-semibold mt-2">Moral of the story: {script.moral}</p>
            </header>

            <div className="space-y-4">
                {script.panels.map((panel, index) => (
                    <div key={panel.id} className="bg-white p-2 rounded-lg shadow-md border border-stone-200 group">
                        <div className="relative w-full aspect-square bg-stone-100 rounded-md overflow-hidden">
                            {panelImages[index] ? (
                                <img src={panelImages[index]} alt={`Panel ${index + 1}`} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <div className="text-center">
                                        <LoadingSpinner />
                                        <p className="text-sm text-stone-500 mt-2">Drawing panel...</p>
                                    </div>
                                </div>
                            )}
                            
                            {/* Speech Bubbles */}
                            {panel.speech_bubbles.map((bubble, bubbleIndex) => (
                                <div 
                                    key={bubbleIndex}
                                    className={`absolute p-2 px-3 bg-white/90 rounded-full shadow-sm text-sm 
                                                ${bubbleIndex === 0 ? 'top-4 left-4' : 'top-16 right-4'}
                                                max-w-[60%]`}
                                    style={{
                                      clipPath: bubbleIndex === 0 
                                        ? 'polygon(0% 0%, 100% 0%, 100% 75%, 30% 75%, 0% 100%, 15% 75%, 0% 75%)'
                                        : 'polygon(0% 0%, 100% 0%, 100% 100%, 85% 75%, 100% 75%, 70% 75%, 0% 75%)'
                                    }}
                                >
                                    {bubble}
                                </div>
                            ))}

                            {/* Caption */}
                            <div className="absolute bottom-0 left-0 right-0 p-2 text-center bg-amber-500/80 text-white text-xs sm:text-sm font-semibold">
                                {panel.caption}
                            </div>
                            
                            {/* Edit Button */}
                            <button
                                onClick={() => onEditPanel(index)}
                                className="absolute bottom-2 right-2 p-2 bg-white/80 rounded-full shadow-md text-stone-700
                                           opacity-0 group-hover:opacity-100 transition-opacity duration-300
                                           hover:bg-amber-100 hover:scale-110"
                                aria-label={`Edit panel ${index + 1}`}
                            >
                                <PencilIcon className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ComicStrip;