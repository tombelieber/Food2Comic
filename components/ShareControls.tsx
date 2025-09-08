
import React from 'react';

interface ShareControlsProps {
    comicId: string;
}

const ShareControls: React.FC<ShareControlsProps> = ({ comicId }) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/comic/${comicId}`;
    const [copied, setCopied] = React.useState(false);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(shareUrl).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
        }).catch(err => {
            console.error('Could not copy text: ', err);
            alert('Failed to copy link.');
        });
    };

    return (
        <div className="mt-8 p-4 bg-amber-100 rounded-lg border border-amber-200 text-center space-y-2">
            <h3 className="font-bold text-lg text-amber-800">Share this comic!</h3>
            <p className="text-sm text-stone-600">Anyone with this link can view this comic.</p>
            <div className="flex items-center justify-center gap-2 max-w-md mx-auto">
                <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    className="w-full p-2 border border-amber-300 bg-white rounded-md shadow-sm text-sm text-stone-700"
                    aria-label="Shareable link"
                />
                <button
                    onClick={copyToClipboard}
                    className="px-4 py-2 bg-amber-600 text-white font-semibold rounded-md hover:bg-amber-700 transition-colors shadow-sm disabled:bg-green-500 disabled:cursor-default"
                    disabled={copied}
                >
                    {copied ? 'Copied!' : 'Copy'}
                </button>
            </div>
        </div>
    );
};

export default ShareControls;
