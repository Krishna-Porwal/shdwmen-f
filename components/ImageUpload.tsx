'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';

interface ImageUploadProps {
  onImagesSelected: (images: string[]) => void;
  maxImages?: number;
  existingImages?: string[];
}

export default function ImageUpload({
  onImagesSelected,
  maxImages = 5,
  existingImages = [],
}: ImageUploadProps) {
  const [images, setImages] = useState<string[]>(existingImages);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newImages = [...images];

    Array.from(files).forEach((file) => {
      if (newImages.length >= maxImages) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          const base64String = e.target.result as string;
          newImages.push(base64String);
          setImages([...newImages]);
          onImagesSelected([...newImages]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (index: number) => {
    const updatedImages = images.filter((_, i) => i !== index);
    setImages(updatedImages);
    onImagesSelected(updatedImages);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.add('border-accent', 'bg-accent/5');
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.currentTarget.classList.remove('border-accent', 'bg-accent/5');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-accent', 'bg-accent/5');

    const files = e.dataTransfer.files;
    if (files && fileInputRef.current) {
      fileInputRef.current.files = files;
      handleFileSelect({ target: fileInputRef.current } as any);
    }
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm text-gray-400 mb-2">
        Product Images {images.length}/{maxImages}
      </label>

      {/* Upload Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-gray-700 rounded-lg p-8 text-center cursor-pointer transition-all hover:border-accent hover:bg-accent/5"
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
        <div className="text-4xl mb-2">📸</div>
        <p className="text-gray-400 mb-2">Drag and drop images here or click to select</p>
        <p className="text-xs text-gray-500">Supported formats: JPG, PNG, WebP (Max {maxImages} images)</p>
      </div>

      {/* Image Preview Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((image, index) => (
            <div key={index} className="relative group">
              <div className="relative w-full aspect-square bg-gray-800 rounded-lg overflow-hidden">
                <Image
                  src={image}
                  alt={`Product image ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </div>
              <button
                onClick={() => handleRemoveImage(index)}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-lg transition-opacity"
              >
                <span className="text-white text-2xl">✕</span>
              </button>
              {index === 0 && (
                <span className="absolute top-2 left-2 px-2 py-1 bg-accent text-black text-xs font-semibold rounded">
                  Main
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Info */}
      {images.length === 0 && (
        <p className="text-xs text-gray-500 p-3 bg-gray-900/50 rounded border border-gray-800">
          💡 Tip: Upload multiple images for better product presentation. First image will be used as main product image.
        </p>
      )}
    </div>
  );
}
