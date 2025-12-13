import React, { useState, useEffect, useCallback } from 'react';
import { cardServiceInstance } from '../../Services/cardService';
import { cardPackServiceInstance } from '../../Services/cardPackService';
import { Card, PagedResult, Tribe } from '../Types/card.types';
import { CardVisual } from '../Interactable_Components/Card';
import { My_button } from '../Interactable_Components/Button';

export default function AdminCards() {
    const [cards, setCards] = useState<Card[]>([]);
    const [page, setPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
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
    const [sortBy, setSortBy] = useState<string>('rarity');
    const [order, setOrder] = useState<string>('desc');

    const [editingCard, setEditingCard] = useState<Card | null>(null);
    const [localEdit, setLocalEdit] = useState<Partial<Card> | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            try {
                const [t, r, packs] = await Promise.all([
                    cardServiceInstance.fetchTribes(),
                    cardServiceInstance.fetchAllRarities(),
                    cardPackServiceInstance.getAvailablePacks()
                ]);
                setTribes(t as any);
                setRarities(r as any);
                setCardPacks((packs || []).map((p: any) => ({ id: p.id, name: p.name })));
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
                sort: sortBy,
                order: order,
                page: pageToFetch,
                pageSize: PAGE_SIZE
            });
            setCards(res.items || []);
            setTotalPages(res.totalPages || 1);
            setPage(res.page || 1);
        } catch (e) {
            console.error(e);
        }
    }, [searchName, minAttack, maxAttack, minHealth, maxHealth, minMana, maxMana, tribeId, cardPackId, rarityId, sortBy, order]);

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
            tribeId: localEdit.tribeId ?? editingCard.tribeId,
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
            setCards(prev => prev.map(c => c.id === updated.id ? updated : c));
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
            <h1 className="page-title">Admin — Cards (Edit mode)</h1>
            {error && <div className="text-red-400">{error}</div>}

            <div className="panel mb-4">
                <div className="inline-controls mb-2">
                    <input className="input" placeholder="Search name" value={searchName} onChange={e => setSearchName(e.target.value)} />
                    <input className="input-small" placeholder="minAtk" value={minAttack} onChange={e => setMinAttack(e.target.value)} />
                    <input className="input-small" placeholder="maxAtk" value={maxAttack} onChange={e => setMaxAttack(e.target.value)} />
                    <input className="input-small" placeholder="minHp" value={minHealth} onChange={e => setMinHealth(e.target.value)} />
                    <input className="input-small" placeholder="maxHp" value={maxHealth} onChange={e => setMaxHealth(e.target.value)} />
                    <input className="input-small" placeholder="minMana" value={minMana} onChange={e => setMinMana(e.target.value)} />
                    <input className="input-small" placeholder="maxMana" value={maxMana} onChange={e => setMaxMana(e.target.value)} />
                </div>
                <div className="inline-controls mb-2">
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
                    <select className="input-small" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                        <option value="rarity">Rarity</option>
                        <option value="name">Name</option>
                        <option value="attack">Attack</option>
                        <option value="health">Health</option>
                        <option value="mana">Mana</option>
                    </select>
                    <select className="input-small" value={order} onChange={e => setOrder(e.target.value)}>
                        <option value="desc">Desc</option>
                        <option value="asc">Asc</option>
                    </select>
                    <My_button label="Apply" handleClick={applyFilters} />
                </div>
            </div>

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

                    <div className="relative bg-white dark:bg-gray-800 p-6 w-full h-full max-w-none rounded-none shadow-lg overflow-auto">
                        <div className="flex items-start justify-between">
                            <h4 className="font-bold mb-2">Edit Card — {editingCard.name}</h4>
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
                                        <option value="">Select tribe</option>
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
                                    <div className="p-6 rounded border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
                                        <div className="text-xs text-gray-500 mb-2">Flavor text preview</div>
                                        <div className="text-2xl md:text-3xl font-semibold text-gray-900 dark:text-gray-100 italic">{(localEdit as any).flavorText ?? ''}</div>
                                    </div>
                                </div>
                                {showDeleteConfirm && (
                                    <div className="mt-4 p-4 rounded border border-red-300 bg-red-50">
                                        <div className="font-bold text-red-700 mb-2">Confirm Delete</div>
                                        <div className="text-sm text-gray-700 mb-3">Are you sure you want to permanently delete this card? This cannot be undone.</div>
                                        <div className="flex gap-2">
                                            <My_button label="Yes, Delete" handleClick={handleDelete} />
                                            <My_button label="Cancel" handleClick={() => setShowDeleteConfirm(false)} />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div>
                                <div className="mb-2">Preview</div>
                                <CardVisual card={{ ...(localEdit as Card) }} isLarge={true} quantity={1} />
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
