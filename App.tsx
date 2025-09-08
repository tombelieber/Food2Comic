
import React, { useState, useCallback, useEffect } from 'react';
import type { SavedComic, Panel } from './types';
import { Language } from './types';
import { generateScript, generatePanelImage, editPanelImage } from './services/geminiService';
import { useLocalStorage } from './hooks/useLocalStorage';
import UploadStep from './components/UploadStep';
import ComicStrip from './components/ComicStrip';
import Controls from './components/Controls';
import LoadingOverlay from './components/LoadingOverlay';
import HistoryPanel from './components/HistoryPanel';
import EditPanelModal from './components/EditPanelModal';
import { BookIcon } from './components/icons/BookIcon';
import ShareControls from './components/ShareControls';
import NotFound from './components/NotFound';

const App: React.FC = () => {
    // App State
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingStep, setLoadingStep] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [route, setRoute] = useState<string>(window.location.hash || '#');

    // Form Inputs
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageBase64, setImageBase64] = useState<string | null>(null);
    const [language, setLanguage] = useState<Language>(Language.TraditionalChinese);
    const [panelCount, setPanelCount] = useState<number>(4);

    // Comic Data
    const [savedComics, setSavedComics] = useLocalStorage<SavedComic[]>('food2comic-history', []);
    const [currentComic, setCurrentComic] = useState<SavedComic | null>(null);
    
    // Editing State
    const [editingPanel, setEditingPanel] = useState<{ index: number; panel: Panel; image: string } | null>(null);
    
    useEffect(() => {
        const handleHashChange = () => {
            setRoute(window.location.hash || '#');
        };
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    useEffect(() => {
        if (route.startsWith('#/comic/')) {
            const comicId = route.substring('#/comic/'.length);
            const comic = savedComics.find(c => c.id === comicId);
            setCurrentComic(comic || null);
        } else {
            setCurrentComic(null);
        }
    }, [route, savedComics]);


    const handleImageChange = (file: File) => {
        setImageFile(file);
        const reader = new FileReader();
        reader.onloadend = () => {
            setImageBase64(reader.result as string);
        };
        reader.readAsDataURL(file);
        setError(null);
    };

    const handleGenerate = useCallback(async () => {
        if (!imageBase64) {
            setError('Please upload an image first.');
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setCurrentComic(null);
        
        try {
            setLoadingStep('Analyzing food and writing script...');
            const base64Data = imageBase64.split(',')[1];
            const scriptData = await generateScript(base64Data, language, panelCount);

            if (scriptData.safety_gate === 'refuse') {
                throw new Error("Sorry, I can't process this image. Please try another food photo!");
            }
            
            const tempImages: (string | null)[] = Array(scriptData.script.panels.length).fill(null);
            
            const tempComic: SavedComic = {
                id: `comic-${Date.now()}`,
                createdAt: Date.now(),
                comicData: scriptData,
                panelImages: tempImages.map(String),
            };
            setCurrentComic(tempComic);
            window.location.hash = `#/comic/${tempComic.id}`;


            const images: string[] = [];
            for (let i = 0; i < scriptData.script.panels.length; i++) {
                const panel = scriptData.script.panels[i];
                setLoadingStep(`Drawing panel ${i + 1} of ${scriptData.script.panels.length}...`);
                const imageBytes = await generatePanelImage(panel, scriptData.image_gen);
                images.push(`data:image/jpeg;base64,${imageBytes}`);
                
                // Update comic in-place without changing route
                setCurrentComic(prev => {
                    if (!prev) return null;
                    const newImages = [...prev.panelImages];
                    newImages[i] = `data:image/jpeg;base64,${imageBytes}`;
                    return { ...prev, panelImages: newImages };
                });
            }

            const finalComic: SavedComic = { ...tempComic, panelImages: images };

            setSavedComics(prev => [finalComic, ...prev.filter(c => c.id !== finalComic.id)]);
            setCurrentComic(finalComic);

        } catch (err) {
            console.error(err);
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(`Oh no! Something went wrong. ${errorMessage}`);
            window.location.hash = '#';
        } finally {
            setIsLoading(false);
            setLoadingStep('');
        }
    }, [imageBase64, language, panelCount, setSavedComics]);

    const handleSaveEditedPanel = async (newPrompt: string) => {
        if (!editingPanel || !currentComic) return;

        setIsLoading(true);
        setLoadingStep(`Redrawing panel ${editingPanel.index + 1}...`);
        setEditingPanel(null); // Close modal

        try {
            const originalImageBase64 = editingPanel.image.split(',')[1];
            const editedImageBytes = await editPanelImage(originalImageBase64, newPrompt);
            const newImageUrl = `data:image/jpeg;base64,${editedImageBytes}`;

            const updatedPanelImages = [...currentComic.panelImages];
            updatedPanelImages[editingPanel.index] = newImageUrl;
            
            const updatedComic = { ...currentComic, panelImages: updatedPanelImages };
            
            setCurrentComic(updatedComic);
            setSavedComics(prev => prev.map(c => c.id === updatedComic.id ? updatedComic : c));

        } catch (err) {
            console.error(err);
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(`Failed to edit panel. ${errorMessage}`);
        } finally {
            setIsLoading(false);
            setLoadingStep('');
        }
    };

    const handleSelectComic = (comic: SavedComic) => {
        window.location.hash = `#/comic/${comic.id}`;
    };

    const handleDeleteComic = (comicId: string) => {
        if(window.confirm('Are you sure you want to delete this comic?')) {
            setSavedComics(prev => prev.filter(c => c.id !== comicId));
             if (currentComic?.id === comicId) {
                window.location.hash = '#/history';
            }
        }
    };
    
    const startOver = () => {
        setImageFile(null);
        setImageBase64(null);
        setError(null);
        window.location.hash = '#';
    };

    const renderContent = () => {
        if (route.startsWith('#/comic/')) {
            if (!currentComic) {
                return <NotFound onNavigateHome={startOver} />;
            }
            return (
                <div>
                    <ComicStrip comicData={currentComic.comicData} panelImages={currentComic.panelImages} onEditPanel={(index) => setEditingPanel({ index, panel: currentComic.comicData.script.panels[index], image: currentComic.panelImages[index] })} />
                    <ShareControls comicId={currentComic.id} />
                    <div className="text-center mt-8">
                        <button
                            onClick={startOver}
                            className="px-8 py-3 bg-amber-600 text-white font-bold rounded-full hover:bg-amber-700 transition-colors shadow-md transform hover:scale-105"
                        >
                            Create Another Comic
                        </button>
                    </div>
                </div>
            );
        }

        if (route === '#/history') {
            return <HistoryPanel savedComics={savedComics} onSelectComic={handleSelectComic} onDeleteComic={handleDeleteComic} onCreateNew={startOver} />;
        }
        
        // Default home route
        return (
            <>
                <UploadStep onImageChange={handleImageChange} imageFile={imageFile} />
                {error && (
                    <div className="text-center my-4 p-4 bg-red-100 border border-red-300 text-red-700 rounded-lg">
                        <p className="font-bold">Error</p>
                        <p>{error}</p>
                    </div>
                )}
                {imageBase64 && (
                    <div className="mt-6">
                        <Controls 
                            language={language}
                            setLanguage={setLanguage}
                            panelCount={panelCount}
                            setPanelCount={setPanelCount}
                            onGenerate={handleGenerate}
                            isDisabled={isLoading}
                        />
                    </div>
                )}
            </>
        );
    };

    return (
        <div className="min-h-screen text-stone-800 p-4 sm:p-8">
            <div className="container mx-auto max-w-4xl">
                <header className="text-center mb-8 relative">
                    <h1 className="text-4xl sm:text-5xl font-bold text-amber-700 font-comic-script cursor-pointer" onClick={startOver}>Food2Comic</h1>
                    <p className="text-stone-600 mt-2">Upload a food photo, get a cultural story comic for kids!</p>
                    {savedComics.length > 0 && route !== '#/history' && (
                        <button 
                            onClick={() => window.location.hash = '#/history'}
                            className="absolute top-0 right-0 flex items-center gap-2 px-4 py-2 bg-white border border-amber-300 text-amber-700 rounded-full shadow-sm hover:bg-amber-50 transition-colors"
                            aria-label="View saved comics"
                        >
                            <BookIcon className="h-5 w-5" />
                            <span className="hidden sm:inline">My Comics</span>
                        </button>
                    )}
                </header>

                {isLoading && <LoadingOverlay step={loadingStep} />}
                
                {editingPanel && (
                    <EditPanelModal
                        isOpen={!!editingPanel}
                        onClose={() => setEditingPanel(null)}
                        panel={editingPanel.panel}
                        panelImage={editingPanel.image}
                        onSave={handleSaveEditedPanel}
                    />
                )}

                <main className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-amber-200">
                    {renderContent()}
                </main>
                
                <footer className="text-center mt-8 text-xs text-stone-500">
                    <p>Generated by Gemini. For educational and entertainment purposes only.</p>
                </footer>
            </div>
        </div>
    );
};

export default App;
