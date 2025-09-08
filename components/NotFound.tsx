
import React from 'react';

interface NotFoundProps {
    onNavigateHome: () => void;
}

const NotFound: React.FC<NotFoundProps> = ({ onNavigateHome }) => {
    return (
        <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-amber-800">Comic Not Found</h2>
            <p className="text-stone-600 mt-2">Sorry, we couldn't find the comic you're looking for.</p>
            <button
                onClick={onNavigateHome}
                className="mt-6 px-6 py-2 bg-amber-600 text-white font-bold rounded-full hover:bg-amber-700 transition-colors"
            >
                Back to Home
            </button>
        </div>
    );
};

export default NotFound;
