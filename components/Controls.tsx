
import React from 'react';
import { Language } from '../types';

interface ControlsProps {
    language: Language;
    setLanguage: (lang: Language) => void;
    panelCount: number;
    setPanelCount: (count: number) => void;
    onGenerate: () => void;
    isDisabled: boolean;
}

const Controls: React.FC<ControlsProps> = ({ language, setLanguage, panelCount, setPanelCount, onGenerate, isDisabled }) => {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Language Selection */}
                <div>
                    <label htmlFor="language" className="block text-sm font-medium text-stone-700 mb-1">Language</label>
                    <select
                        id="language"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value as Language)}
                        disabled={isDisabled}
                        className="w-full p-2 border border-stone-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500"
                    >
                        <option value={Language.TraditionalChinese}>繁體中文</option>
                        <option value={Language.English}>English</option>
                    </select>
                </div>

                {/* Panel Count Selection */}
                <div>
                    <label htmlFor="panelCount" className="block text-sm font-medium text-stone-700 mb-1">
                        Number of Panels: <span className="font-bold text-amber-700">{panelCount}</span>
                    </label>
                     <input
                        id="panelCount"
                        type="range"
                        min="4"
                        max="8"
                        step="1"
                        value={panelCount}
                        onChange={(e) => setPanelCount(Number(e.target.value))}
                        disabled={isDisabled}
                        className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                    />
                </div>
            </div>
            
            <div className="text-center">
                 <button
                    onClick={onGenerate}
                    disabled={isDisabled}
                    className="w-full sm:w-auto px-12 py-4 bg-amber-600 text-white font-bold rounded-full hover:bg-amber-700 transition-all shadow-lg transform hover:scale-105 disabled:bg-stone-400 disabled:cursor-not-allowed disabled:scale-100"
                >
                    Generate Comic!
                </button>
            </div>
        </div>
    );
};

export default Controls;
