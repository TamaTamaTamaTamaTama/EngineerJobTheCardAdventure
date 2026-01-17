import React, { useState, useEffect, useCallback } from 'react';
import { cardServiceInstance } from '../../Services/cardService';
import { cardPackServiceInstance } from '../../Services/cardPackService';
import { keywordServiceInstance } from '../../Services/keywordService';
import { Card, PagedResult, Tribe } from '../DTOs/card.types';
import { CardVisual } from '../Interactable_Components/Card';
import { My_button } from '../Interactable_Components/Button';
import { Keyword } from '../DTOs/keyword.types';

export default function AdminCards() {
    const [cards, setCards] = useState<Card[]>([]);
    const [page, setPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [totalCount, setTotalCount] = useState<number>(0);
    const PAGE_SIZE = 9;
    const [searchName, setSearchName] = useState<string>('');
    const [minAttack, setMinAttack] = useState<string>('');
    const [maxAttack, setMaxAttack] = useState<string>('');
    const [minHealth, setMinHealth] = useState<string>('');
    const [maxHealth, setMaxHealth] = useState<string>('');
    const [minMana, setMinMana] = useState<string>('');
    const [maxMana, setMaxMana] = useState<string>('');
    const [tribeId, setTribeId] = useState<string>('');
    const [rarityId, setRarityId] = useState<string>('');
    const [cardPackId, setCardPackId] = useState<string>('');
    const [tribes, setTribes] = useState<Tribe[]>([]);
    const [rarities, setRarities] = useState<{ id: number; name: string }[]>([]);
    const [cardPacks, setCardPacks] = useState<{ id: number; name: string }[]>([]);
    const [keywords, setKeywords] = useState<Keyword[]>([]);
    const [selectedKeywordId, setSelectedKeywordId] = useState<string>('');
    const [sortBy, setSortBy] = useState<string>('rarity');
    const [order, setOrder] = useState<string>('desc');

    const clampedSetter = (setter: (v: string) => void, minVal: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const v = e.target.value;
        if (v === '') { setter(''); return; }
        const n = parseInt(v, 10);
        if (isNaN(n)) return;
        setter(String(Math.max(minVal, n)));
    };

    const [editingCard, setEditingCard] = useState<Card | null>(null);
    const [localEdit, setLocalEdit] = useState<Partial<Card> | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            try {
                const [t, r, packs, kws] = await Promise.all([
                    cardServiceInstance.fetchTribes(),
                    cardServiceInstance.fetchAllRarities(),
                    cardPackServiceInstance.getAvailablePacks(),
                    keywordServiceInstance.fetchKeywords()
                ]);
                setTribes(t as any);
                setRarities(r as any);
                setCardPacks((packs || []).map((p: any) => ({ id: p.id, name: p.name })));
                setKeywords(kws);
            } catch (e) {
            }
            void fetchPaged(1);
        };
        void load();
    }, []);

    const fetchPaged = useCallback(async (pageToFetch: number) => {
        try {
            const res: PagedResult<Card> = await cardServiceInstance.fetchCards({
                name: searchName || undefined,
                minAttack: minAttack !== '' ? Number(minAttack) : undefined,
                maxAttack: maxAttack !== '' ? Number(maxAttack) : undefined,
                minHealth: minHealth !== '' ? Number(minHealth) : undefined,
                maxHealth: maxHealth !== '' ? Number(maxHealth) : undefined,
                minMana: minMana !== '' ? Number(minMana) : undefined,
                maxMana: maxMana !== '' ? Number(maxMana) : undefined,
                tribeId: tribeId !== '' ? Number(tribeId) : undefined,
                cardPackId: cardPackId !== '' ? Number(cardPackId) : undefined,
                rarityId: rarityId !== '' ? Number(rarityId) : undefined,
                keywordId: selectedKeywordId !== '' ? Number(selectedKeywordId) : undefined,
                sort: sortBy,
                order: order,
                page: pageToFetch,
                pageSize: PAGE_SIZE
            });
            setCards(res.items || []);
            setTotalPages(res.totalPages || 1);
            setTotalCount(res.totalCount || 0);
            setPage(res.page || 1);
        } catch (e) {
            console.error(e);
        }
    }, [searchName, minAttack, maxAttack, minHealth, maxHealth, minMana, maxMana, tribeId, cardPackId, rarityId, selectedKeywordId, sortBy, order]);

    const applyFilters = () => {
        void fetchPaged(1);
    };

    const gotoPage = (next: number) => {
        if (next < 1 || next > totalPages) return;
        void fetchPaged(next);
    };

    const openEditor = (card: Card) => {
        setEditingCard(card);
        setLocalEdit({ ...card, tribeId: (card as any).tribeId ?? (card.tribe ? card.tribe.id : undefined) });
    };

    const handleConfirmSave = async () => {
        if (!editingCard || !localEdit) return;
        setError(null);
        const payload: any = {
            name: localEdit.name ?? editingCard.name,
            description: localEdit.description ?? editingCard.description,
            rarityId: localEdit.rarityId ?? editingCard.rarityId,
            tribeId: localEdit.tribeId !== undefined ? localEdit.tribeId : editingCard.tribeId,
            attack: localEdit.attack ?? editingCard.attack,
            health: localEdit.health ?? editingCard.health,
            manaCost: localEdit.manaCost ?? editingCard.manaCost,
            cardPackId: localEdit.cardPackId ?? editingCard.cardPackId,
            flavorText: (localEdit as any).flavorText ?? undefined
        };

        if (payload.cardPackId === undefined || payload.cardPackId === null) {
            setError('Card Pack required');
            return;
        }
        try {
            const updated = await cardServiceInstance.updateCard(editingCard.id, payload);
            const enrichedCard = {
                ...updated,
                tribe: updated.tribeId ? tribes.find(t => t.id === updated.tribeId) : undefined,
                rarity: rarities.find(r => r.id === updated.rarityId) as any
            };
            setCards(prev => prev.map(c => c.id === updated.id ? enrichedCard : c));
            setEditingCard(null);
            setLocalEdit(null);
            setShowDeleteConfirm(false);
        } catch (e: any) {
            setError(e?.message || 'Save failed');
        }
    };

    const handleDelete = async () => {
        if (!editingCard) return;
        setError(null);
        try {
            await cardServiceInstance.deleteCard(editingCard.id);
            setCards(prev => prev.filter(c => c.id !== editingCard.id));
            setEditingCard(null);
            setLocalEdit(null);
            setShowDeleteConfirm(false);
        } catch (e: any) {
            setError(e?.message || 'Delete failed');
        }
    };

    const handleCancelEdit = () => {
        setEditingCard(null);
        setLocalEdit(null);
    };

    function CardList({ items }: { items: Card[] }) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map(card => (
                    <div key={card.id} onClick={() => openEditor(card)} className="cursor-pointer">
                        <CardVisual card={card} quantity={1} />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="panel-stack">
            <h1 className="page-title">Cards (Edit mode)</h1>
            {error && <div className="text-red-400">{error}</div>}

            <div className="panel mb-4">
                <div className="flex flex-wrap gap-4 mb-2">
                    <div className="flex flex-col">
                        <label className="text-sm text-mutedForeground mb-1">Name</label>
                        <input className="input" placeholder="Search name" value={searchName} onChange={e => setSearchName(e.target.value)} />
                    </div>
                    <div className="flex flex-col">
                        <label className="text-sm text-mutedForeground mb-1">Attack</label>
                        <div className="flex gap-1">
                            <input type="number" min="0" className="input-small" placeholder="min" value={minAttack} onChange={clampedSetter(setMinAttack, 0)} />
                            <input type="number" min="0" className="input-small" placeholder="max" value={maxAttack} onChange={clampedSetter(setMaxAttack, 0)} />
                        </div>
                    </div>
                    <div className="flex flex-col">
                        <label className="text-sm text-mutedForeground mb-1">Health</label>
                        <div className="flex gap-1">
                            <input type="number" min="1" className="input-small" placeholder="min" value={minHealth} onChange={clampedSetter(setMinHealth, 1)} />
                            <input type="number" min="1" className="input-small" placeholder="max" value={maxHealth} onChange={clampedSetter(setMaxHealth, 1)} />
                        </div>
                    </div>
                    <div className="flex flex-col">
                        <label className="text-sm text-mutedForeground mb-1">Mana</label>
                        <div className="flex gap-1">
                            <input type="number" min="0" className="input-small" placeholder="min" value={minMana} onChange={clampedSetter(setMinMana, 0)} />
                            <input type="number" min="0" className="input-small" placeholder="max" value={maxMana} onChange={clampedSetter(setMaxMana, 0)} />
                        </div>
                    </div>
                </div>

                <div className="mb-4">
                    <label className="text-sm text-mutedForeground mb-1 block">Filters</label>
                    <div className="inline-controls">
                        <select className="w-32 input-small" value={tribeId} onChange={e => setTribeId(e.target.value)}>
                            <option value="">Any Tribe</option>
                            {tribes.map(t => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
                        </select>
                        <select className="w-32 input-small" value={rarityId} onChange={e => setRarityId(e.target.value)}>
                            <option value="">Any Rarity</option>
                            {rarities.map(r => <option key={r.id} value={String(r.id)}>{r.name}</option>)}
                        </select>
                        <select className="w-48 input-small" value={cardPackId} onChange={e => setCardPackId(e.target.value)}>
                            <option value="">Any Pack</option>
                            {cardPacks.map(p => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
                        </select>
                        <select className="w-48 input-small" value={selectedKeywordId} onChange={e => setSelectedKeywordId(e.target.value)}>
                            <option value="">Any Keyword</option>
                            {keywords.map(k => <option key={k.id} value={String(k.id)}>{k.name}</option>)}
                        </select>
                    </div>
                </div>

                <div className="flex items-end gap-4 mb-2">
                    <div className="flex flex-col">
                        <label className="text-sm text-mutedForeground mb-1">Sort by</label>
                        <select className="input-small" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                            <option value="rarity">Rarity</option>
                            <option value="name">Name</option>
                            <option value="attack">Attack</option>
                            <option value="health">Health</option>
                            <option value="mana">Mana</option>
                            <option value="tribe">Tribe</option>
                        </select>
                    </div>
                    <div className="flex flex-col">
                        <label className="text-sm text-mutedForeground mb-1">Order</label>
                        <select className="input-small" value={order} onChange={e => setOrder(e.target.value)}>
                            <option value="desc">Desc</option>
                            <option value="asc">Asc</option>
                        </select>
                    </div>
                    <My_button label="Apply" handleClick={applyFilters} />
                </div>
            </div>

            <div className="mb-2 text-sm text-mutedForeground">Total cards: {totalCount}</div>

            <div className="mb-4 inline-controls">
                <button className="small-btn" onClick={() => gotoPage(page - 1)} disabled={page <= 1}>Prev</button>
                <div className="px-3 py-1">Page {page} / {totalPages}</div>
                <button className="small-btn" onClick={() => gotoPage(page + 1)} disabled={page >= totalPages}>Next</button>
            </div>

            <CardList items={cards} />

            <div className="mb-4 inline-controls">
                <button className="small-btn" onClick={() => gotoPage(page - 1)} disabled={page <= 1}>Prev</button>
                <div className="px-3 py-1">Page {page} / {totalPages}</div>
                <button className="small-btn" onClick={() => gotoPage(page + 1)} disabled={page >= totalPages}>Next</button>
            </div>

            {editingCard && localEdit && (
                <div className="fixed inset-0 z-50">
                    <div className="absolute inset-0 bg-black/60" onClick={handleCancelEdit} />

                    <div className="relative bg-card text-foreground p-6 w-full h-full max-w-none rounded-none shadow-lg overflow-auto">
                        <div className="flex items-start justify-between">
                            <h4 className="font-bold mb-2">Edit Card: {editingCard.name}</h4>
                        </div>

                        <div className="grid grid-cols-2 gap-6 mt-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Name</label>
                                <input className="input" value={localEdit.name ?? ''} onChange={e => setLocalEdit(s => ({ ...(s || {}), name: e.target.value }))} />

                                <label className="block text-sm font-medium mt-3 mb-1">Description</label>
                                <textarea className="input mt-1 h-32" value={localEdit.description ?? ''} onChange={e => setLocalEdit(s => ({ ...(s || {}), description: e.target.value }))} />

                                <div className="grid grid-cols-3 gap-2 mt-3">
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Attack</label>
                                        <input type="number" inputMode="numeric" min={0} step={1} className="input" value={String(localEdit.attack ?? editingCard.attack ?? 0)} onFocus={e => e.currentTarget.select()} onBlur={e => { if (e.currentTarget.value === '') setLocalEdit(s => ({ ...(s || {}), attack: 0 })); }} onChange={e => setLocalEdit(s => ({ ...(s || {}), attack: Number(e.target.value || 0) }))} />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Health</label>
                                        <input type="number" inputMode="numeric" min={0} step={1} className="input" value={String(localEdit.health ?? editingCard.health ?? 0)} onFocus={e => e.currentTarget.select()} onBlur={e => { if (e.currentTarget.value === '') setLocalEdit(s => ({ ...(s || {}), health: 0 })); }} onChange={e => setLocalEdit(s => ({ ...(s || {}), health: Number(e.target.value || 0) }))} />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Mana</label>
                                        <input type="number" inputMode="numeric" min={0} step={1} className="input" value={String(localEdit.manaCost ?? editingCard.manaCost ?? 0)} onFocus={e => e.currentTarget.select()} onBlur={e => { if (e.currentTarget.value === '') setLocalEdit(s => ({ ...(s || {}), manaCost: 0 })); }} onChange={e => setLocalEdit(s => ({ ...(s || {}), manaCost: Number(e.target.value || 0) }))} />
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2 mt-3">
                                    <select className="input" value={String(localEdit.rarityId ?? editingCard.rarityId ?? '')} onChange={e => setLocalEdit(s => ({ ...(s || {}), rarityId: e.target.value ? Number(e.target.value) : undefined }))}>
                                        <option value="">Select rarity</option>
                                        {rarities.map(r => <option key={r.id} value={String(r.id)}>{r.name}</option>)}
                                    </select>
                                    <select className="input" value={String(localEdit.tribeId ?? editingCard.tribeId ?? '')} onChange={e => setLocalEdit(s => ({ ...(s || {}), tribeId: e.target.value ? Number(e.target.value) : undefined }))}>
                                        <option value="">No tribe</option>
                                        {tribes.map(t => <option key={t.id} value={String(t.id)}>{t.name}</option>)}
                                    </select>
                                    <select className="input" value={String(localEdit.cardPackId ?? editingCard.cardPackId ?? '')} onChange={e => setLocalEdit(s => ({ ...(s || {}), cardPackId: e.target.value ? Number(e.target.value) : undefined }))} aria-required="true" required>
                                        <option value="">Select pack (required)</option>
                                        {cardPacks.map(p => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
                                    </select>
                                </div>

                                <label className="block text-sm font-medium mt-3 mb-1">Flavor Text (collection)</label>
                                <textarea className="input mt-1 h-24" value={(localEdit as any).flavorText ?? ''} onChange={e => setLocalEdit(s => ({ ...(s || {}), flavorText: e.target.value }))} placeholder="Short flavor text shown in collection" />

                                <div className="flex gap-2 mt-4">
                                    <My_button label="Cancel" handleClick={handleCancelEdit} />
                                    <My_button label="Confirm Save" handleClick={handleConfirmSave} />
                                    <My_button label="Delete" handleClick={() => setShowDeleteConfirm(true)} />
                                </div>

                                <div className="mt-6 w-full">
                                    <div className="p-6 rounded border border-border bg-card">
                                        <div className="text-xs text-mutedForeground mb-2">Flavor text preview</div>
                                        <div className="text-2xl md:text-3xl font-semibold text-foreground italic">{(localEdit as any).flavorText ?? ''}</div>
                                    </div>
                                </div>
                                {showDeleteConfirm && (
                                    <div className="mt-4 p-4 rounded border border-red-700 bg-red-900/30">
                                        <div className="font-bold text-red-400 mb-2">Confirm Delete</div>
                                        <div className="text-sm text-foreground mb-3">Are you sure you want to permanently delete this card? This cannot be undone.</div>
                                        <div className="flex gap-2">
                                            <My_button label="Yes, Delete" handleClick={handleDelete} />
                                            <My_button label="Cancel" handleClick={() => setShowDeleteConfirm(false)} />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div>
                                <div className="mb-2">Preview</div>
                                <CardVisual card={{
                                    ...(localEdit as Card),
                                    tribe: localEdit.tribeId ? tribes.find(t => t.id === localEdit.tribeId) : undefined,
                                    rarity: rarities.find(r => r.id === (localEdit.rarityId ?? editingCard.rarityId)) as any
                                }}
                                    keywords={keywords} isLarge={false} quantity={1} className="max-w-[300px]" />
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
