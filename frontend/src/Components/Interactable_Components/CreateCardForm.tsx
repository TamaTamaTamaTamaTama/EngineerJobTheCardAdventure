import React, { useState, useEffect, useRef } from 'react';
import { cardServiceInstance } from '../../Services/cardService';
import { cardPackServiceInstance } from '../../Services/cardPackService';
import { Rarity, Tribe, Card } from '../Types/card.types';
import { My_button } from './Button';
import { CardVisual } from './Card';
import ImageCropper from './ImageCropper';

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
    const [processedFile, setProcessedFile] = useState<File | null>(null);
    const [processedPreviewUrl, setProcessedPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        const init = async () => {
            try { const r = await cardServiceInstance.fetchAllRarities(); setRarities(r); } catch { }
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

            if (processedFile) {
                try {
                    const res = await cardServiceInstance.uploadCardImage(created.id, processedFile);
                    setError('Card created and image uploaded: ' + (res.imagePath || ''));
                } catch (e: any) {
                    setError('Card created but image upload failed: ' + (e?.message || 'error'));
                }
            } else {
                setError('Card created successfully (id: ' + created.id + ')');
            }

            setName('');
            setDescription('');
            setFlavorText('');
            setAttack('0');
            setHealth('0');
            setMana('0');
            setRarityId('');
            setTribeId('');
            setCardPackId('');
            setProcessedFile(null);
            setProcessedPreviewUrl(null);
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
        id: 0,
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
        imagePath: processedPreviewUrl ?? '/Images/CardsSplashArt/placeholder.jpg'
    };

    const customImage = processedPreviewUrl ? (
        <img src={processedPreviewUrl} alt="processed" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', userSelect: 'none' }} draggable={false} />
    ) : undefined;

    return (
        <div className="panel-stack">
            <h1 className="page-title">Card Creator</h1>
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
                                <ImageCropper
                                    type="card"
                                    displayWidth={300}
                                    onImageReady={(file, url, _cropRect) => {
                                        setProcessedFile(file);
                                        setProcessedPreviewUrl(url);
                                    }}
                                    onError={setError}
                                    onClear={() => {
                                        setProcessedFile(null);
                                        setProcessedPreviewUrl(null);
                                    }}
                                />
                            </div>

                            <div className="flex gap-2 mt-4">
                                <My_button label="Create" handleClick={handleCreate} />
                            </div>

                            <div className="mt-6 p-4 rounded border border-border bg-card text-foreground">
                                <div className="text-xs text-mutedForeground mb-2">Flavor text preview</div>
                                <div className="text-2xl md:text-3xl font-semibold italic whitespace-normal break-words break-all leading-snug text-left max-h-48 overflow-auto">{flavorText || ''}</div>
                            </div>
                        </div>

                        <div className="lg:col-span-2">
                            <div className="mb-4">
                                <div className="relative mx-auto" style={{ width: 400, height: Math.round(400 * 572 / 1024) }}>
                                    <CardVisual card={previewCard} isLarge={true} quantity={1} customImage={customImage} className="w-full" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
