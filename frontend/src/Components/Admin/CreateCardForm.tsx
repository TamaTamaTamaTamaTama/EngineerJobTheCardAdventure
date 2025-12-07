import React, { useState, useEffect, useRef } from 'react';
import { cardServiceInstance } from '../../Services/cardService';
import { cardPackServiceInstance } from '../../Services/cardPackService';
import { Rarity, Tribe, Card } from '../Types/card.types';
import { My_button } from '../Interactable_Components/Button';
import { CardVisual } from '../Interactable_Components/Card';

export type CreateCardFormProps = {
    onCreated?: (created: any) => void;
};

export default function CreateCardForm({ onCreated }: CreateCardFormProps) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [flavorText, setFlavorText] = useState('');
    const [attack, setAttack] = useState('0');
    const [health, setHealth] = useState('0');
    const [mana, setMana] = useState('0');
    const [rarities, setRarities] = useState<Rarity[]>([]);
    const [rarityId, setRarityId] = useState<string>('');
    const [tribes, setTribes] = useState<Tribe[]>([]);
    const [tribeId, setTribeId] = useState<string>('');
    const [cardPacks, setCardPacks] = useState<{ id: number; name: string }[]>([]);
    const [cardPackId, setCardPackId] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [processedFile, setProcessedFile] = useState<File | null>(null);
    const [processedPreviewUrl, setProcessedPreviewUrl] = useState<string | null>(null);
    const [imgNaturalW, setImgNaturalW] = useState<number | null>(null);
    const [imgNaturalH, setImgNaturalH] = useState<number | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const imgRef = useRef<HTMLImageElement | null>(null);
    const [translate, setTranslate] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const dragStart = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
    const DISPLAY_W = 680;
    const DISPLAY_H = Math.round(DISPLAY_W * 572 / 1024);

    useEffect(() => {
        const init = async () => {
            try {
                const r = await cardServiceInstance.fetchAllRarities();
                setRarities(r);
            } catch { }
            try { const t = await cardServiceInstance.fetchTribes(); setTribes(t); } catch { }
            try { const packs = await cardPackServiceInstance.getAvailablePacks(); setCardPacks(packs.map(p => ({ id: p.id, name: p.name }))); } catch { }
        };
        void init();
    }, []);

    const handleCreate = async () => {
        setError(null);
        if (!name.trim()) { setError('Name required'); return; }
        if (!cardPackId) { setError('Card Pack required'); return; }
        try {
            const payload: any = {
                name: name.trim(),
                description,
                flavorText: flavorText || undefined,
                rarityId: rarityId ? Number(rarityId) : undefined,
                tribeId: tribeId ? Number(tribeId) : undefined,
                attack: Number(attack) || 0,
                health: Number(health) || 0,
                manaCost: Number(mana) || 0,
                cardPackId: Number(cardPackId)
            };
            const created = await cardServiceInstance.createCard(payload);
            let toUpload: File | null = processedFile ?? null;
            if (!toUpload && file) {
                if (!imgNaturalW || !imgNaturalH) {
                    setError('Image metadata not loaded; cannot process upload');
                } else {
                    try {
                        const imgEl = new Image();
                        const srcUrl = URL.createObjectURL(file);
                        await new Promise((res, rej) => { imgEl.onload = res; imgEl.onerror = rej; imgEl.src = srcUrl; });
                        if (imgEl.naturalWidth < 1024 || imgEl.naturalHeight < 572) {
                            URL.revokeObjectURL(srcUrl);
                            throw new Error('Image is too small to auto-process');
                        }
                        const scale = Math.max(DISPLAY_W / imgNaturalW, DISPLAY_H / imgNaturalH);
                        const sx = Math.round((- translate.x) / scale);
                        const sy = Math.round((- translate.y) / scale);
                        const sWidth = Math.round(DISPLAY_W / scale);
                        const sHeight = Math.round(DISPLAY_H / scale);
                        const canvas = document.createElement('canvas');
                        canvas.width = 1024; canvas.height = 572;
                        const ctx = canvas.getContext('2d');
                        if (!ctx) { URL.revokeObjectURL(srcUrl); throw new Error('Canvas not supported'); }
                        ctx.imageSmoothingEnabled = true;
                        ctx.imageSmoothingQuality = 'high';
                        ctx.drawImage(imgEl, sx, sy, sWidth, sHeight, 0, 0, 1024, 572);
                        const blob: Blob | null = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
                        URL.revokeObjectURL(srcUrl);
                        if (!blob) throw new Error('Failed to process image');
                        const outFile = new File([blob], (file.name.replace(/\.[^/.]+$/, '') + '.jpg'), { type: 'image/jpeg' });
                        toUpload = outFile;
                        const outUrl = URL.createObjectURL(blob);
                        setProcessedFile(outFile);
                        setProcessedPreviewUrl(outUrl);
                    } catch (e: any) {
                        setError('Card created but image not uploaded: ' + (e?.message || 'auto-processing failed'));
                    }
                }
            }

            if (toUpload) {
                try {
                    const res = await cardServiceInstance.uploadCardImage(created.id, toUpload);
                    setError('Card created and image uploaded: ' + (res.imagePath || ''));
                } catch (e: any) {
                    setError('Card created but image upload failed: ' + (e?.message || 'error'));
                }
            } else {
                setError('Card created successfully (id: ' + created.id + ')');
            }
            setName(''); setDescription(''); setFlavorText(''); setAttack('0'); setHealth('0'); setMana('0'); setRarityId(''); setTribeId(''); setCardPackId(''); setFile(null); setPreviewUrl(null); setProcessedFile(null); setProcessedPreviewUrl(null); setImgNaturalW(null); setImgNaturalH(null); setTranslate({ x: 0, y: 0 });
            if (onCreated) onCreated(created);
        } catch (e: any) {
            setError(e?.message || 'Create failed');
        }
    };



    const previewRarity = !rarityId
        ? { id: 0, name: 'No rarity', craftingCost: 0, disenchantGold: 0, disenchantDust: 0 }
        : (rarities.find(r => String(r.id) === String(rarityId)) || { id: Number(rarityId), name: 'Common', craftingCost: 0, disenchantGold: 0, disenchantDust: 0 });
    const previewTribe = tribes.find(t => String(t.id) === String(tribeId)) || undefined;
    const previewCard: Card = {
        id: -1,
        name: name || 'New Card',
        description: description || '',
        flavorText: flavorText || undefined,
        attack: Number(attack) || 0,
        health: Number(health) || 0,
        manaCost: Number(mana) || 0,
        rarityId: previewRarity.id,
        rarity: previewRarity as Rarity,
        tribeId: previewTribe?.id,
        tribe: previewTribe,
        cardPackId: cardPackId ? Number(cardPackId) : 0,
        cardPack: null,
        imagePath: previewUrl ?? '/Images/CardsSplashArt/placeholder.jpg'
    };

    const previewScale = (imgNaturalW && imgNaturalH) ? Math.max(DISPLAY_W / imgNaturalW, DISPLAY_H / imgNaturalH) : 1;


    const customImage = processedPreviewUrl ? (
        <img src={processedPreviewUrl} alt="processed" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', userSelect: 'none' }} draggable={false} />
    ) : previewUrl ? (
        <img
            ref={imgRef}
            src={previewUrl}
            alt="to-crop"
            style={{
                position: 'absolute',
                left: translate.x + 'px',
                top: translate.y + 'px',
                userSelect: 'none',
                pointerEvents: 'none',
                width: imgNaturalW ? imgNaturalW * previewScale : 'auto',
                height: imgNaturalH ? imgNaturalH * previewScale : 'auto'
            }}
            draggable={false}
        />
    ) : undefined;

    return (
        <div className="panel-stack">
            <h1 className="page-title">Admin — Create Card</h1>
            <div className="panel mb-4">
                <div className="panel-content">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-1">
                            {error && <div className="text-sm text-red-500 mb-2">{error}</div>}
                            <div>
                                <label className="block text-sm font-medium mb-1">Name</label>
                                <input className="input" placeholder="Name" value={name} onChange={e => setName(e.target.value)} />

                                <label className="block text-sm font-medium mt-3 mb-1">Description</label>
                                <textarea className="input mt-1 h-32" placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} />

                                <div className="grid grid-cols-3 gap-2 mt-3">
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Attack</label>
                                        <input type="number" inputMode="numeric" min={0} step={1} className="input" placeholder="Attack" value={attack} onFocus={() => { if (attack === '0') setAttack(''); }} onBlur={() => { if (attack === '') setAttack('0'); }} onChange={e => setAttack(e.target.value.replace(/[^0-9]/g, ''))} />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Health</label>
                                        <input type="number" inputMode="numeric" min={0} step={1} className="input" placeholder="Health" value={health} onFocus={() => { if (health === '0') setHealth(''); }} onBlur={() => { if (health === '') setHealth('0'); }} onChange={e => setHealth(e.target.value.replace(/[^0-9]/g, ''))} />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Mana</label>
                                        <input type="number" inputMode="numeric" min={0} step={1} className="input" placeholder="Mana" value={mana} onFocus={() => { if (mana === '0') setMana(''); }} onBlur={() => { if (mana === '') setMana('0'); }} onChange={e => setMana(e.target.value.replace(/[^0-9]/g, ''))} />
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2 mt-3">
                                    <select className="input" value={rarityId} onChange={e => setRarityId(e.target.value)}>
                                        <option value="">Select rarity</option>
                                        {rarities.map(r => <option key={r.id} value={String(r.id)}>{r.name}</option>)}
                                    </select>
                                    <select className="input" value={tribeId} onChange={e => setTribeId(e.target.value)}>
                                        <option value="">Select tribe</option>
                                        {tribes.map(t => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
                                    </select>
                                    <select className="input" value={cardPackId} onChange={e => setCardPackId(e.target.value)} aria-required="true" required>
                                        <option value="">Select pack (required)</option>
                                        {cardPacks.map(p => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
                                    </select>
                                </div>

                                <label className="block text-sm font-medium mt-3 mb-1">Flavor Text (collection)</label>
                                <textarea className="input mt-1 h-24" value={flavorText} onChange={e => setFlavorText(e.target.value)} placeholder="Short flavor text shown in collection" />
                            </div>

                            <div className="mt-3">
                                <label className="block text-sm font-medium mb-1">Splash Image (optional)</label>
                                <input type="file" accept="image/*" onChange={async e => {
                                    const f = e.target.files?.[0] ?? null;
                                    setProcessedFile(null);
                                    setProcessedPreviewUrl(null);
                                    setFile(f);
                                    setImgNaturalW(null); setImgNaturalH(null);
                                    if (f) {
                                        const url = URL.createObjectURL(f);
                                        setPreviewUrl(url);
                                        const img = new Image();
                                        img.onload = () => {
                                            setImgNaturalW(img.naturalWidth);
                                            setImgNaturalH(img.naturalHeight);
                                            if (img.naturalWidth < 1024 || img.naturalHeight < 572) {
                                                setError('Image is too small. Minimum size is 1024x572.');
                                                setFile(null);
                                                setPreviewUrl(null);
                                                URL.revokeObjectURL(url);
                                                return;
                                            }

                                            const scale = Math.max(DISPLAY_W / img.naturalWidth, DISPLAY_H / img.naturalHeight);
                                            const dispW = img.naturalWidth * scale;
                                            const dispH = img.naturalHeight * scale;
                                            const tx = Math.round((DISPLAY_W - dispW) / 2);
                                            const ty = Math.round((DISPLAY_H - dispH) / 2);
                                            setTranslate({ x: tx, y: ty });
                                            setError(null);
                                        };
                                        img.onerror = () => { setError('Failed to load image'); URL.revokeObjectURL(url); setPreviewUrl(null); setFile(null); };
                                        img.src = url;
                                    } else setPreviewUrl(null);
                                }} />
                                <div className="text-xs text-gray-500 mt-1">Image will be validated and cropped server-side to 1024×572 (jpg).</div>
                            </div>

                            <div className="flex gap-2 mt-4">
                                <My_button label="Create" handleClick={handleCreate} />
                            </div>

                            <div className="mt-6 p-4 rounded border border-gray-200 bg-white text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white">
                                <div className="text-xs text-gray-400 dark:text-gray-300 mb-2">Flavor text preview</div>
                                <div className="text-2xl md:text-3xl font-semibold italic whitespace-normal break-words break-all leading-snug text-left max-h-48 overflow-auto">{flavorText || ''}</div>
                            </div>
                        </div>



                        <div className="lg:col-span-2">
                            <div className="mb-4">
                                <div className="text-sm text-gray-500 mb-2">Live Card Preview</div>
                                <div
                                    ref={containerRef}
                                    className="relative mx-auto"
                                    style={{ width: DISPLAY_W, height: DISPLAY_H, touchAction: 'none' }}
                                    onMouseDown={e => {
                                        if (!previewUrl || processedPreviewUrl) return;
                                        e.preventDefault();
                                        setIsDragging(true);
                                        dragStart.current = { x: e.clientX, y: e.clientY, tx: translate.x, ty: translate.y };
                                    }}
                                    onMouseMove={e => {
                                        if (!isDragging || !imgNaturalW || !imgNaturalH) return;
                                        const dx = e.clientX - dragStart.current.x;
                                        const dy = e.clientY - dragStart.current.y;
                                        const scale = Math.max(DISPLAY_W / imgNaturalW, DISPLAY_H / imgNaturalH);
                                        const dispW = imgNaturalW * scale;
                                        const dispH = imgNaturalH * scale;
                                        const minX = Math.min(0, DISPLAY_W - dispW);
                                        const minY = Math.min(0, DISPLAY_H - dispH);
                                        let nx = dragStart.current.tx + dx;
                                        let ny = dragStart.current.ty + dy;
                                        if (nx > 0) nx = 0; if (nx < minX) nx = minX;
                                        if (ny > 0) ny = 0; if (ny < minY) ny = minY;
                                        setTranslate({ x: nx, y: ny });
                                    }}
                                    onMouseUp={e => { setIsDragging(false); }}
                                    onMouseLeave={e => { setIsDragging(false); }}
                                >
                                    <CardVisual card={previewCard} isLarge={true} quantity={1} customImage={customImage} className="w-full" />
                                </div>

                                {previewUrl && !processedPreviewUrl && (
                                    <div className="flex gap-2 mt-2">
                                        <My_button label="Reset Position" handleClick={() => {
                                            if (!imgNaturalW || !imgNaturalH) return;
                                            const scale = Math.max(DISPLAY_W / imgNaturalW, DISPLAY_H / imgNaturalH);
                                            const dispW = imgNaturalW * scale;
                                            const dispH = imgNaturalH * scale;
                                            const tx = Math.round((DISPLAY_W - dispW) / 2);
                                            const ty = Math.round((DISPLAY_H - dispH) / 2);
                                            setTranslate({ x: tx, y: ty });
                                        }} />
                                        <My_button label="Apply Crop" handleClick={async () => {
                                            if (!file || !imgNaturalW || !imgNaturalH) return;
                                            try {
                                                const imgEl = new Image();
                                                const srcUrl = URL.createObjectURL(file);
                                                await new Promise((res, rej) => { imgEl.onload = res; imgEl.onerror = rej; imgEl.src = srcUrl; });
                                                const scale = Math.max(DISPLAY_W / imgNaturalW, DISPLAY_H / imgNaturalH);
                                                const sx = Math.round((- translate.x) / scale);
                                                const sy = Math.round((- translate.y) / scale);
                                                const sWidth = Math.round(DISPLAY_W / scale);
                                                const sHeight = Math.round(DISPLAY_H / scale);
                                                const canvas = document.createElement('canvas');
                                                canvas.width = 1024; canvas.height = 572;
                                                const ctx = canvas.getContext('2d');
                                                if (!ctx) throw new Error('Canvas not supported');
                                                ctx.imageSmoothingEnabled = true;
                                                ctx.imageSmoothingQuality = 'high';
                                                ctx.drawImage(imgEl, sx, sy, sWidth, sHeight, 0, 0, 1024, 572);
                                                const blob: Blob | null = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
                                                URL.revokeObjectURL(srcUrl);
                                                if (!blob) throw new Error('Failed to crop image');
                                                const outFile = new File([blob], (file.name.replace(/\.[^/.]+$/, '') + '.jpg'), { type: 'image/jpeg' });
                                                const outUrl = URL.createObjectURL(blob);
                                                setProcessedFile(outFile);
                                                setProcessedPreviewUrl(outUrl);
                                            } catch (err: any) {
                                                setError('Failed to process image: ' + (err?.message || String(err)));
                                            }
                                        }} />
                                    </div>
                                )}

                                {processedPreviewUrl && (
                                    <div className="mt-2">
                                        <div className="text-sm text-gray-500 mb-1">Cropped preview</div>
                                        <img src={processedPreviewUrl} alt="processed" className="w-64 h-auto rounded shadow-sm object-contain" />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
