import React, { useState, useEffect } from 'react';
import type { Panel } from '../types';

interface EditPanelModalProps {
    isOpen: boolean;
    onClose: () => void;
    panel: Panel;
    panelImage: string;
    onSave: (newPrompt: string) => void;
}

const EditPanelModal: React.FC<EditPanelModalProps> = ({ isOpen, onClose, panel, panelImage, onSave }) => {
    const [promptText, setPromptText] = useState(panel.thumbnail_prompt);

    useEffect(() => {
        setPromptText(panel.thumbnail_prompt);
    }, [panel]);

    if (!isOpen) {
        return null;
    }

    const handleSave = () => {
        onSave(promptText);
    };

    return (
        <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-panel-title"
        >
            <div 
                className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-6">
                    <h2 id="edit-panel-title" className="text-xl font-bold text-amber-800">Edit Panel Image</h2>
                    <p className="text-sm text-stone-500 mt-1">Change the prompt below to redraw the image.</p>
                </div>
                
                <div className="px-6 space-y-4">
                    <img src={panelImage} alt="Panel to edit" className="w-full aspect-square object-cover rounded-lg border border-stone-200" />
                    <div>
                        <label htmlFor="prompt-textarea" className="block text-sm font-medium text-stone-700 mb-1">
                            Visual Description Prompt
                        </label>
                        <textarea
                            id="prompt-textarea"
                            value={promptText}
                            onChange={(e) => setPromptText(e.target.value)}
                            rows={3}
                            className="w-full p-2 border border-stone-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500"
                        />
                    </div>
                </div>

                <div className="p-6 bg-stone-50 mt-4 flex justify-end gap-4">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-white border border-stone-300 text-stone-700 font-semibold rounded-full hover:bg-stone-100 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-6 py-2 bg-amber-600 text-white font-bold rounded-full hover:bg-amber-700 transition-colors shadow-sm"
                    >
                        Save & Redraw
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditPanelModal;