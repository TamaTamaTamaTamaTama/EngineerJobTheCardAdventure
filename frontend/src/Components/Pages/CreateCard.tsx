import React, { useState, useEffect } from 'react';
import { cardServiceInstance } from '../../Services/cardService';
import { cardPackServiceInstance } from '../../Services/cardPackService';
import { Rarity, Tribe } from '../Types/card.types';
import { My_button } from '../Interactable_Components/Button';
import { useNavigate } from 'react-router-dom';

export default function CreateCard() {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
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
    const navigate = useNavigate();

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
        try {
            const payload: any = {
                name: name.trim(),
                description,
                rarityId: rarityId ? Number(rarityId) : undefined,
                tribeId: tribeId ? Number(tribeId) : undefined,
                attack: Number(attack) || 0,
                health: Number(health) || 0,
                manaCost: Number(mana) || 0,
                cardPackId: cardPackId ? Number(cardPackId) : undefined
            };
            const created = await cardServiceInstance.createCard(payload);

            if (file) {
                try {
                    const res = await cardServiceInstance.uploadCardImage(created.id, file);
                    setError('Card created and image uploaded: ' + (res.imagePath || ''));
                } catch (e: any) {
                    setError('Card created but image upload failed: ' + (e?.message || 'error'));
                }
            } else {
                setError('Card created successfully (id: ' + created.id + ')');
            }

            setName(''); setDescription(''); setAttack('0'); setHealth('0'); setMana('0'); setFile(null); setPreviewUrl(null);

            try { navigate('/admin/cards'); } catch { }
        } catch (e: any) {
            setError(e?.message || 'Create failed');
        }
    };

    return (
        <div className="panel-stack">
            <h1 className="page-title">Create New Card</h1>
            {error && <div className="text-red-400">{error}</div>}
            <div className="panel p-4 max-w-2xl">
                <input className="input" placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
                <textarea className="input" placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} />
                <div className="grid grid-cols-3 gap-2">
                    <input className="input" placeholder="Attack" value={attack} onChange={e => setAttack(e.target.value.replace(/[^0-9]/g, ''))} />
                    <input className="input" placeholder="Health" value={health} onChange={e => setHealth(e.target.value.replace(/[^0-9]/g, ''))} />
                    <input className="input" placeholder="Mana" value={mana} onChange={e => setMana(e.target.value.replace(/[^0-9]/g, ''))} />
                </div>
                <div className="grid grid-cols-3 gap-2 mt-2">
                    <select className="input" value={rarityId} onChange={e => setRarityId(e.target.value)}>
                        <option value="">Select rarity</option>
                        {rarities.map(r => <option key={r.id} value={String(r.id)}>{r.name}</option>)}
                    </select>
                    <select className="input" value={tribeId} onChange={e => setTribeId(e.target.value)}>
                        <option value="">Select tribe</option>
                        {tribes.map(t => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
                    </select>
                    <select className="input" value={cardPackId} onChange={e => setCardPackId(e.target.value)}>
                        <option value="">Optional pack</option>
                        {cardPacks.map(p => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
                    </select>
                </div>
                <div className="mt-3">
                    <label className="block text-sm font-medium mb-1">Splash Image (optional)</label>
                    <input type="file" accept="image/*" onChange={e => {
                        const f = e.target.files?.[0] ?? null;
                        setFile(f);
                        if (f) {
                            const url = URL.createObjectURL(f);
                            setPreviewUrl(url);
                        } else setPreviewUrl(null);
                    }} />
                    {previewUrl && <img src={previewUrl} alt="preview" className="mt-2 rounded shadow-sm w-64 h-auto object-contain" />}
                    <div className="text-xs text-gray-500 mt-1">Image will be validated and cropped server-side to 1024×572 (jpg).</div>
                </div>
                <div className="flex gap-2 mt-4">
                    <My_button label="Create" handleClick={handleCreate} />
                </div>
            </div>
        </div>
    );
}
