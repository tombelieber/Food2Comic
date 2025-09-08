
import React from 'react';
import LoadingSpinner from './LoadingSpinner';

interface LoadingOverlayProps {
    step: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ step }) => {
    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex flex-col items-center justify-center z-50">
            <div className="bg-white p-8 rounded-2xl shadow-2xl text-center">
                <LoadingSpinner />
                <p className="mt-4 text-stone-700 font-semibold">{step}</p>
                <p className="text-sm text-stone-500 mt-1">Please wait, magic is happening...</p>
            </div>
        </div>
    );
};

export default LoadingOverlay;
