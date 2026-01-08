import React, { useState, useRef } from 'react';
import { My_button } from './Button';

export type ImageType = 'card' | 'pack';

const CONFIG = {
    card: { outputW: 1024, outputH: 572, minW: 1024, minH: 572 },
    pack: { outputW: 1024, outputH: 1024, minW: 1024, minH: 1024 }
};

export interface CropRect {
    sx: number;
    sy: number;
    sw: number;
    sh: number;
}

export interface ImageCropperProps {
    type: ImageType;
    displayWidth?: number;
    onImageReady: (file: File, previewUrl: string, cropRect: CropRect) => void;
    onError?: (message: string) => void;
    onClear?: () => void;
}

export default function ImageCropper({ type, displayWidth = 300, onImageReady, onError, onClear }: ImageCropperProps) {
    const cfg = CONFIG[type];
    const aspectRatio = cfg.outputW / cfg.outputH;
    const displayH = Math.round(displayWidth / aspectRatio);

    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [processedPreviewUrl, setProcessedPreviewUrl] = useState<string | null>(null);
    const [imgNaturalW, setImgNaturalW] = useState<number | null>(null);
    const [imgNaturalH, setImgNaturalH] = useState<number | null>(null);
    const [translate, setTranslate] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const dragStart = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
    const containerRef = useRef<HTMLDivElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0] ?? null;
        setProcessedPreviewUrl(null);
        setFile(f);
        setImgNaturalW(null);
        setImgNaturalH(null);

        if (f) {
            const url = URL.createObjectURL(f);
            setPreviewUrl(url);
            const img = new Image();
            img.onload = () => {
                setImgNaturalW(img.naturalWidth);
                setImgNaturalH(img.naturalHeight);
                if (img.naturalWidth < cfg.minW || img.naturalHeight < cfg.minH) {
                    onError?.(`Image is too small. Minimum size is ${cfg.minW}×${cfg.minH}.`);
                    setFile(null);
                    setPreviewUrl(null);
                    URL.revokeObjectURL(url);
                    return;
                }
                const scale = Math.max(displayWidth / img.naturalWidth, displayH / img.naturalHeight);
                const dispW = img.naturalWidth * scale;
                const dispH = img.naturalHeight * scale;
                const tx = (displayWidth - dispW) / 2;
                const ty = (displayH - dispH) / 2;
                setTranslate({ x: tx, y: ty });
            };
            img.onerror = () => {
                onError?.('Failed to load image');
                URL.revokeObjectURL(url);
                setPreviewUrl(null);
                setFile(null);
            };
            img.src = url;
        } else {
            setPreviewUrl(null);
        }
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        if (!previewUrl || processedPreviewUrl || !containerRef.current) return;
        e.preventDefault();
        setIsDragging(true);
        const rect = containerRef.current.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        dragStart.current = { x: px, y: py, tx: translate.x, ty: translate.y };
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging || !imgNaturalW || !imgNaturalH || !containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const dx = px - dragStart.current.x;
        const dy = py - dragStart.current.y;
        const scale = Math.max(displayWidth / imgNaturalW, displayH / imgNaturalH);
        const dispW = imgNaturalW * scale;
        const dispH = imgNaturalH * scale;
        const minX = Math.min(0, displayWidth - dispW);
        const minY = Math.min(0, displayH - dispH);
        let nx = dragStart.current.tx + dx;
        let ny = dragStart.current.ty + dy;
        if (nx > 0) nx = 0;
        if (nx < minX) nx = minX;
        if (ny > 0) ny = 0;
        if (ny < minY) ny = minY;
        setTranslate({ x: nx, y: ny });
    };

    const handleMouseUp = () => setIsDragging(false);
    const handleMouseLeave = () => setIsDragging(false);

    const resetPosition = () => {
        if (!imgNaturalW || !imgNaturalH) return;
        const scale = Math.max(displayWidth / imgNaturalW, displayH / imgNaturalH);
        const dispW = imgNaturalW * scale;
        const dispH = imgNaturalH * scale;
        const tx = (displayWidth - dispW) / 2;
        const ty = (displayH - dispH) / 2;
        setTranslate({ x: tx, y: ty });
    };

    const applyCrop = async () => {
        if (!file || !imgNaturalW || !imgNaturalH) return;
        try {
            const imgEl = new Image();
            const srcUrl = URL.createObjectURL(file);
            await new Promise((res, rej) => { imgEl.onload = res; imgEl.onerror = rej; imgEl.src = srcUrl; });
            const scale = Math.max(displayWidth / imgNaturalW, displayH / imgNaturalH);
            let sx = (-translate.x) / scale;
            let sy = (-translate.y) / scale;
            let sWidth = displayWidth / scale;
            let sHeight = displayH / scale;
            if (sWidth > imgNaturalW) sWidth = imgNaturalW;
            if (sHeight > imgNaturalH) sHeight = imgNaturalH;
            if (sx < 0) sx = 0;
            if (sy < 0) sy = 0;
            if (sx + sWidth > imgNaturalW) sx = Math.max(0, imgNaturalW - sWidth);
            if (sy + sHeight > imgNaturalH) sy = Math.max(0, imgNaturalH - sHeight);
            const canvas = document.createElement('canvas');
            canvas.width = cfg.outputW;
            canvas.height = cfg.outputH;
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('Canvas not supported');
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(imgEl, sx, sy, sWidth, sHeight, 0, 0, cfg.outputW, cfg.outputH);
            const blob: Blob | null = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
            URL.revokeObjectURL(srcUrl);
            if (!blob) throw new Error('Failed to crop image');
            const outFile = new File([blob], file.name.replace(/\.[^/.]+$/, '') + '.jpg', { type: 'image/jpeg' });
            const outUrl = URL.createObjectURL(blob);
            setProcessedPreviewUrl(outUrl);
            const cropRect: CropRect = { sx: Math.round(sx), sy: Math.round(sy), sw: Math.round(sWidth), sh: Math.round(sHeight) };
            onImageReady(outFile, outUrl, cropRect);
        } catch (err: any) {
            onError?.('Failed to process image: ' + (err?.message || String(err)));
        }
    };

    const clearImage = () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        if (processedPreviewUrl) URL.revokeObjectURL(processedPreviewUrl);
        setFile(null);
        setPreviewUrl(null);
        setProcessedPreviewUrl(null);
        setImgNaturalW(null);
        setImgNaturalH(null);
        setTranslate({ x: 0, y: 0 });
        if (inputRef.current) {
            try { inputRef.current.value = ''; } catch { }
        }
        onClear?.();
    };

    const previewScale = (imgNaturalW && imgNaturalH) ? Math.max(displayWidth / imgNaturalW, displayH / imgNaturalH) : 1;

    return (
        <div>
            <input ref={inputRef} type="file" accept="image/*" onChange={handleFileChange} />
            <div className="text-xs text-gray-500 mt-1 mb-2">
                Min size: {cfg.minW}×{cfg.minH}. Output: {cfg.outputW}×{cfg.outputH} (JPEG).
            </div>

            {previewUrl && !processedPreviewUrl && (
                <div
                    ref={containerRef}
                    className="relative overflow-hidden border border-border rounded cursor-move"
                    style={{ width: displayWidth, height: displayH, touchAction: 'none' }}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseLeave}
                >
                    <img
                        src={previewUrl}
                        alt="to-crop"
                        style={{
                            position: 'absolute',
                            left: translate.x + 'px',
                            top: translate.y + 'px',
                            userSelect: 'none',
                            pointerEvents: 'none',
                            width: imgNaturalW ? imgNaturalW * previewScale : 'auto',
                            height: imgNaturalH ? imgNaturalH * previewScale : 'auto',
                            maxWidth: 'none',
                            maxHeight: 'none'
                        }}
                        draggable={false}
                    />
                </div>
            )}

            {processedPreviewUrl && (
                <div className="mt-2">
                    <div className="text-sm text-gray-500 mb-1">Cropped preview</div>
                    <img src={processedPreviewUrl} alt="processed" className="rounded shadow-sm object-cover" style={{ width: displayWidth, height: displayH }} />
                </div>
            )}

            {previewUrl && !processedPreviewUrl && (
                <div className="flex gap-2 mt-2">
                    <My_button label="Reset Position" handleClick={resetPosition} />
                    <My_button label="Apply Crop" handleClick={applyCrop} />
                    <My_button label="Clear" handleClick={clearImage} />
                </div>
            )}

            {processedPreviewUrl && (
                <div className="flex gap-2 mt-2">
                    <My_button label="Clear" handleClick={clearImage} />
                </div>
            )}
        </div>
    );
}
