
import React, { useRef, useState } from 'react';

interface ImageUploadProps {
  onImageSelected: (base64: string) => void;
  currentImage: string | null;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelected, currentImage }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelected(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-xl mx-auto space-y-6">
      <div 
        className={`relative w-full aspect-[3/4] overflow-hidden rounded-2xl bg-stone-100 border-2 border-dashed border-stone-300 transition-all duration-500 flex items-center justify-center ${currentImage ? 'border-solid border-stone-800' : ''}`}
        onClick={() => !currentImage && fileInputRef.current?.click()}
      >
        {currentImage ? (
          <img 
            src={currentImage} 
            alt="Twoje zdjęcie" 
            className="w-full h-full object-cover animate-fade-in"
          />
        ) : (
          <div className="text-center p-8 space-y-4">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
              <svg className="w-8 h-8 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <p className="text-stone-600 font-medium">Prześlij swoje selfie</p>
            <p className="text-stone-400 text-sm">Zadbaj o naturalne oświetlenie i twarz na wprost</p>
          </div>
        )}
      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />
      
      {currentImage && (
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="text-stone-500 hover:text-stone-800 transition-colors text-xs uppercase tracking-widest underline decoration-stone-300 underline-offset-4"
        >
          Zmień zdjęcie
        </button>
      )}
    </div>
  );
};

export default ImageUpload;
