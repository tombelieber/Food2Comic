import React, { useState, useCallback } from 'react';
import { CameraIcon } from './icons/CameraIcon';

interface UploadStepProps {
    onImageChange: (file: File) => void;
    imageFile: File | null;
}

const UploadStep: React.FC<UploadStepProps> = ({ onImageChange, imageFile }) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleFileChange = (files: FileList | null) => {
        if (files && files.length > 0) {
            onImageChange(files[0]);
        }
    };

    // Fix: Corrected the drag event type from HTMLDivElement to HTMLLabelElement to match the label element.
    const onDragEnter = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);
    
    // Fix: Corrected the drag event type from HTMLDivElement to HTMLLabelElement to match the label element.
    const onDragLeave = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    // Fix: Corrected the drag event type from HTMLDivElement to HTMLLabelElement to match the label element.
    const onDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);
    
    // Fix: Corrected the drag event type from HTMLDivElement to HTMLLabelElement to match the label element.
    const onDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        handleFileChange(e.dataTransfer.files);
    }, [handleFileChange]);


    return (
        <div className="text-center">
            <label
                htmlFor="file-upload"
                className={`
                    relative block w-full aspect-video rounded-xl border-2 border-dashed
                    ${isDragging ? 'border-amber-500 bg-amber-100' : 'border-stone-300 bg-stone-50'}
                    cursor-pointer transition-colors flex items-center justify-center
                `}
                onDragEnter={onDragEnter}
                onDragLeave={onDragLeave}
                onDragOver={onDragOver}
                onDrop={onDrop}
            >
                <input
                    id="file-upload"
                    name="file-upload"
                    type="file"
                    className="sr-only"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e.target.files)}
                />
                {imageFile ? (
                    <img
                        src={URL.createObjectURL(imageFile)}
                        alt="Preview"
                        className="w-full h-full object-contain rounded-xl"
                    />
                ) : (
                    <div className="space-y-2 text-stone-500 p-4">
                        <CameraIcon className="mx-auto h-12 w-12" />
                        <span className="font-semibold text-amber-700">Click to upload</span> or drag and drop
                        <p className="text-xs">A delicious photo of some food!</p>
                    </div>
                )}
            </label>
        </div>
    );
};

export default UploadStep;