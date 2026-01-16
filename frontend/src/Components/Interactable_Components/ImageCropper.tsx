import React, { useState, useCallback, useRef } from 'react';
import CropperImport from 'react-easy-crop';
import type { Area } from 'react-easy-crop';
import { My_button } from './Button';

const Cropper = CropperImport as any;

export type ImageType = 'card' | 'pack';

const CONFIG = {
    card: { outputW: 1024, outputH: 572, minW: 1024, minH: 572, aspect: 1024 / 572 },
    pack: { outputW: 1024, outputH: 1024, minW: 1024, minH: 1024, aspect: 1 }
};

export interface CropRect { sx: number; sy: number; sw: number; sh: number; }

export interface ImageCropperProps {
    type: ImageType;
    displayWidth?: number;
    onImageReady: (file: File, previewUrl: string, cropRect: CropRect) => void;
    onError?: (message: string) => void;
    onClear?: () => void;
}

export default function ImageCropper({ type, displayWidth = 300, onImageReady, onError, onClear }: ImageCropperProps) {
    const cfg = CONFIG[type];

    const [image, setImage] = useState<string | null>(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
    const [processedUrl, setProcessedUrl] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const onCropComplete = useCallback((_area: Area, pixels: Area) => {
        setCroppedAreaPixels(pixels);
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.src = url;
        img.onload = () => {
            if (img.naturalWidth < cfg.minW || img.naturalHeight < cfg.minH) {
                onError?.(`The image needs to be at least ${cfg.minW}x${cfg.minH}px.`);
                URL.revokeObjectURL(url);
                return;
            }
            setImage(url);
            setProcessedUrl(null);
        };
    };

    const applyCrop = async () => {
        if (!image || !croppedAreaPixels) return;
        try {
            const canvas = document.createElement('canvas');
            const img = new Image();
            img.src = image;
            await img.decode();
            canvas.width = cfg.outputW;
            canvas.height = cfg.outputH;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            ctx.drawImage(
                img,
                croppedAreaPixels.x, croppedAreaPixels.y,
                croppedAreaPixels.width, croppedAreaPixels.height,
                0, 0, cfg.outputW, cfg.outputH
            );
            canvas.toBlob((blob) => {
                if (!blob) return;
                const file = new File([blob], 'cropped_image.jpg', { type: 'image/jpeg' });
                const outUrl = URL.createObjectURL(blob);
                setProcessedUrl(outUrl);
                onImageReady(file, outUrl, {
                    sx: Math.round(croppedAreaPixels.x),
                    sy: Math.round(croppedAreaPixels.y),
                    sw: Math.round(croppedAreaPixels.width),
                    sh: Math.round(croppedAreaPixels.height)
                });
            }, 'image/jpeg', 0.9);
        } catch (err) {
            onError?.('Błąd podczas procesowania obrazu.');
        }
    };

    const clear = () => {
        if (image) URL.revokeObjectURL(image);
        if (processedUrl) URL.revokeObjectURL(processedUrl);
        setImage(null);
        setProcessedUrl(null);
        setCrop({ x: 0, y: 0 });
        if (inputRef.current) inputRef.current.value = '';
        onClear?.();
    };

    return (
        <div className="flex flex-col gap-3">
            <input ref={inputRef} type="file" accept="image/*" onChange={handleFileChange} />
            <div className="text-xs text-gray-400">Min: {cfg.minW}x{cfg.minH}px. Output: {cfg.outputW}x{cfg.outputH}px.</div>

            {image && !processedUrl && (
                <div className="flex flex-col gap-3">
                    { }
                    <div
                        className="relative overflow-hidden border border-border rounded"
                        style={{ width: displayWidth, height: displayWidth / cfg.aspect }}
                    >
                        <Cropper
                            image={image}
                            crop={crop}
                            zoom={1.2}
                            aspect={cfg.aspect}
                            onCropChange={setCrop}
                            onCropComplete={onCropComplete}
                            showGrid={false}
                            zoomWithScroll={false}
                            objectFit="horizontal-cover"
                            style={{
                                containerStyle: { background: 'transparent' },
                                mediaStyle: { maxWidth: 'none', maxHeight: 'none' },
                                cropAreaStyle: { border: 'none', boxShadow: 'none' }
                            }}
                        />
                    </div>
                    <div className="flex gap-2">
                        <My_button label="Reset Position" handleClick={() => setCrop({ x: 0, y: 0 })} />
                        <My_button label="Apply Crop" handleClick={applyCrop} />
                        <My_button label="Clear" handleClick={clear} />
                    </div>
                </div>
            )}

            {processedUrl && (
                <div className="flex flex-col gap-3">
                    <div className="text-sm font-medium text-gray-300">Cropped preview:</div>
                    <img src={processedUrl} alt="Cropped" className="rounded border border-border" style={{ width: displayWidth }} />
                    <div className="w-fit">
                        <My_button label="Clear" handleClick={clear} />
                    </div>
                </div>
            )}
        </div>
    );
}