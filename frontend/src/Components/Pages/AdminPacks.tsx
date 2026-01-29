import React, { useEffect, useState } from 'react';
import { CardPack, PackRarityProbabilities } from '../DTOs/cardpack.types';
import { Card } from '../DTOs/card.types';
import { cardPackServiceInstance } from '../../Services/cardPackService';
import { cardServiceInstance } from '../../Services/cardService';
import { My_button } from '../Interactable_Components/Button';
import MessageModal from '../Interactable_Components/MessageModal';

export default function AdminPacks() {
    const [packs, setPacks] = useState<CardPack[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [editing, setEditing] = useState<CardPack | null>(null);
    const [pool, setPool] = useState<Card[]>([]);
    const [allCards, setAllCards] = useState<Card[]>([]);
    const [selectedCardToAdd, setSelectedCardToAdd] = useState<number | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
    const [probabilities, setProbabilities] = useState<PackRarityProbabilities>({ commonPercentage: 0, rarePercentage: 0, epicPercentage: 0, legendaryPercentage: 0, exaltedPercentage: 0 });
    const [allowAddToPool, setAllowAddToPool] = useState<boolean>(true);
    const [modalInfo, setModalInfo] = useState<{ title: string; message: string; type: 'success' | 'error' } | null>(null);

    const computeNormalized = (s: string) => s.trim().replace(/\s+/g, '-').toLowerCase();

    useEffect(() => {
        void load();
    }, []);

    const load = async () => {
        setLoading(true);
        setError(null);
        try {
            const p = await cardPackServiceInstance.getAllPacks();
            setPacks(p || []);
            const cards = await cardServiceInstance.fetchAllCards();
            setAllCards(cards || []);
        } catch (e: any) {
            setError(e?.message || 'Failed to load');
        } finally {
            setLoading(false);
        }
    };

    const openEditor = async (pack: CardPack) => {
        setEditing({ ...pack });
        setAllowAddToPool(true);


        try {
            const poolRes = await cardPackServiceInstance.getCardPool(pack.id);
            setPool(poolRes || []);
        } catch (e) {
            setPool([]);
        }


        try {
            const details = await cardPackServiceInstance.getPackDetails(pack.id);
            if (details && details.probabilities) {
                setProbabilities({
                    commonPercentage: details.probabilities.commonPercentage ?? 0,
                    rarePercentage: details.probabilities.rarePercentage ?? 0,
                    epicPercentage: details.probabilities.epicPercentage ?? 0,
                    legendaryPercentage: details.probabilities.legendaryPercentage ?? 0,
                    exaltedPercentage: details.probabilities.exaltedPercentage ?? 0,
                });
            } else {
                setProbabilities({ commonPercentage: 0, rarePercentage: 0, epicPercentage: 0, legendaryPercentage: 0, exaltedPercentage: 0 });
            }
        } catch (e) {
            setProbabilities({ commonPercentage: 0, rarePercentage: 0, epicPercentage: 0, legendaryPercentage: 0, exaltedPercentage: 0 });
        }
    };



    const handleSave = async () => {
        if (!editing) return;
        setError(null);
        try {
            if (editing.id === 0) {
                const created = await cardPackServiceInstance.createPack(editing);
                setPacks(prev => [created, ...prev]);
                setEditing(null);
            } else {
                const updated = await cardPackServiceInstance.updatePack(editing.id, editing);

                const payload = {
                    cardPackId: editing.id,
                    commonPercentage: Number(probabilities.commonPercentage || 0),
                    rarePercentage: Number(probabilities.rarePercentage || 0),
                    epicPercentage: Number(probabilities.epicPercentage || 0),
                    legendaryPercentage: Number(probabilities.legendaryPercentage || 0),
                    exaltedPercentage: Number(probabilities.exaltedPercentage || 0)
                };
                const sum = payload.commonPercentage + payload.rarePercentage + payload.epicPercentage + payload.legendaryPercentage + payload.exaltedPercentage;
                if (Math.abs(sum - 100) > 0.0001) {
                    setError(`Pack saved, but probabilities not updated. They must sum to 100%. Current sum: ${sum}`);
                    setPacks(prev => prev.map(p => p.id === updated.id ? updated : p));
                    return;
                }
                await cardPackServiceInstance.upsertProbabilities(editing.id, payload);

                setPacks(prev => prev.map(p => p.id === updated.id ? updated : p));
                setEditing(null);
            }
        } catch (e: any) {
            setError(e?.message || 'Save failed');
        }
    };

    const handleDelete = (id: number) => {
        setConfirmDeleteId(id);
    };

    const performDelete = async (id: number) => {
        setConfirmDeleteId(null);
        try {
            await cardPackServiceInstance.deletePack(id);
            setPacks(prev => prev.filter(p => p.id !== id));
        } catch (e: any) {
            setError(e?.message || 'Delete failed');
        }
    };

    const handleAddCardToPack = async () => {
        if (!editing || !selectedCardToAdd) return;
        try {
            await cardPackServiceInstance.addCardToPack(editing.id, selectedCardToAdd);
            const addedCard = allCards.find(c => c.id === selectedCardToAdd);
            if (addedCard) setPool(prev => [...prev, addedCard]);
            setSelectedCardToAdd(null);
        } catch (e: any) {
            setError(e?.message || 'Failed to add card to pack');
        }
    };

    const handleRemoveCard = async (cardId: number) => {
        if (!editing) return;
        try {
            await cardPackServiceInstance.removeCardFromPack(editing.id, cardId);
            setPool(prev => prev.filter(c => c.id !== cardId));
        } catch (e: any) {
            setError(e?.message || 'Failed to remove card from pack');
        }
    };

    const saveProbabilities = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editing) return;
        try {

            const payload = {
                commonPercentage: Number(probabilities.commonPercentage || 0),
                rarePercentage: Number(probabilities.rarePercentage || 0),
                epicPercentage: Number(probabilities.epicPercentage || 0),
                legendaryPercentage: Number(probabilities.legendaryPercentage || 0),
                exaltedPercentage: Number(probabilities.exaltedPercentage || 0)
            };

            const sum = payload.commonPercentage + payload.rarePercentage + payload.epicPercentage + payload.legendaryPercentage + payload.exaltedPercentage;
            if (Math.abs(sum - 100) > 0.0001) {
                setError(`Probabilities must sum to 100%. Current sum: ${sum}`);
                return;
            }

            await cardPackServiceInstance.upsertProbabilities(editing.id, payload);
            setModalInfo({ title: 'Success', message: 'Probabilities saved', type: 'success' });
        } catch (e: any) {
            setError(e?.message || 'Failed to save probabilities');
        }
    };

    return (
        <div className="panel-stack">
            <h1 className="page-title">Card Packs</h1>
            {error && <div className="text-red-400">{error}</div>}

            {confirmDeleteId !== null && (
                <div className="fixed inset-0 z-60 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/60" onClick={() => setConfirmDeleteId(null)} />
                    <div className="relative bg-card text-foreground p-6 w-full max-w-md mx-auto rounded shadow-lg">
                        <h3 className="font-bold mb-2">Confirm Delete</h3>
                        <p className="mb-4">Are you sure you want to delete this card pack? This action cannot be undone.</p>
                        <div className="flex justify-end gap-2">
                            <button className="small-btn" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
                            <button className="small-btn bg-red-600 text-white" onClick={() => performDelete(confirmDeleteId!)}>Delete</button>
                        </div>
                    </div>
                </div>
            )}



            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {packs.map(p => (
                    <div key={p.id} className="panel">
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="font-bold">{p.name}</div>
                                <div className="text-xs text-mutedForeground">Price: {p.price} - Cards: {p.cardsInside}</div>
                            </div>
                            <div className="flex gap-2">
                                <button className="small-btn" onClick={() => void openEditor(p)}>Edit</button>
                                <button className="small-btn" onClick={() => handleDelete(p.id)}>Delete</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {editing && (
                <div className="fixed inset-0 z-50">
                    <div className="absolute inset-0 bg-black/60" onClick={() => setEditing(null)} />
                    <div className="relative bg-card text-foreground p-6 w-full max-w-4xl mx-auto mt-8 rounded shadow-lg overflow-auto">
                        <h3 className="font-bold">{editing.id === 0 ? 'Create Pack' : `Edit Pack: ${editing.name}`}</h3>
                        {error && <div className="text-red-400 mt-2 p-2 border border-red-700 rounded bg-red-900/30">{error}</div>}

                        <div className="grid grid-cols-2 gap-4 mt-4">
                            <div>
                                <label className="block text-sm">Name</label>
                                <input className="input" value={editing.name} onChange={e => setEditing(s => s ? ({ ...s, name: e.target.value, normalizedName: computeNormalized(e.target.value) }) : s)} />

                                <label className="block text-sm mt-2">Normalized Name</label>
                                <input className="input" value={editing.normalizedName} readOnly title="Automatically generated from Name" />

                                <label className="block text-sm mt-2">Description</label>
                                <textarea className="input h-24" value={editing.description} onChange={e => setEditing(s => s ? ({ ...s, description: e.target.value }) : s)} />

                                <div className="grid grid-cols-3 gap-2 mt-2">
                                    <div className="flex flex-col">
                                        <label className="text-xs text-mutedForeground mb-1">Price</label>
                                        <input
                                            type="number"
                                            className="input"
                                            value={editing.price}
                                            onChange={e => setEditing(s => s ? ({ ...s, price: Number(e.target.value || 0) }) : s)}
                                            onFocus={e => (e.target as HTMLInputElement).select()}
                                        />
                                    </div>
                                    <div className="flex flex-col">
                                        <label className="text-xs text-mutedForeground mb-1">Cards Inside</label>
                                        <input
                                            type="number"
                                            className="input"
                                            value={editing.cardsInside}
                                            onChange={e => setEditing(s => s ? ({ ...s, cardsInside: Number(e.target.value || 1) }) : s)}
                                            onFocus={e => (e.target as HTMLInputElement).select()}
                                        />
                                    </div>
                                    <label className="flex items-center gap-2"><input type="checkbox" checked={editing.isAvailable} onChange={e => setEditing(s => s ? ({ ...s, isAvailable: e.target.checked }) : s)} /> Available</label>
                                </div>

                                <div className="mt-4">
                                    <h4 className="font-semibold">Pity thresholds</h4>
                                    <div className="grid grid-cols-2 gap-2 mt-2">
                                        <input
                                            type="number"
                                            min={1}
                                            step={1}
                                            className="input"
                                            placeholder="Common threshold"
                                            value={editing.pityTimerThresholdCommon ?? ''}
                                            onChange={e => { const v = e.target.value; if (v === '') { setEditing(s => s ? ({ ...s, pityTimerThresholdCommon: undefined }) : s); return; } const n = Math.floor(Number(v)); if (!Number.isFinite(n) || n <= 0) { setEditing(s => s ? ({ ...s, pityTimerThresholdCommon: undefined }) : s); } else { setEditing(s => s ? ({ ...s, pityTimerThresholdCommon: n }) : s); } }}
                                            onFocus={e => (e.target as HTMLInputElement).select()}
                                        />
                                        <input
                                            type="number"
                                            min={1}
                                            step={1}
                                            className="input"
                                            placeholder="Rare threshold"
                                            value={editing.pityTimerThresholdRare ?? ''}
                                            onChange={e => { const v = e.target.value; if (v === '') { setEditing(s => s ? ({ ...s, pityTimerThresholdRare: undefined }) : s); return; } const n = Math.floor(Number(v)); if (!Number.isFinite(n) || n <= 0) { setEditing(s => s ? ({ ...s, pityTimerThresholdRare: undefined }) : s); } else { setEditing(s => s ? ({ ...s, pityTimerThresholdRare: n }) : s); } }}
                                            onFocus={e => (e.target as HTMLInputElement).select()}
                                        />
                                        <input
                                            type="number"
                                            min={1}
                                            step={1}
                                            className="input"
                                            placeholder="Epic threshold"
                                            value={editing.pityTimerThresholdEpic ?? ''}
                                            onChange={e => { const v = e.target.value; if (v === '') { setEditing(s => s ? ({ ...s, pityTimerThresholdEpic: undefined }) : s); return; } const n = Math.floor(Number(v)); if (!Number.isFinite(n) || n <= 0) { setEditing(s => s ? ({ ...s, pityTimerThresholdEpic: undefined }) : s); } else { setEditing(s => s ? ({ ...s, pityTimerThresholdEpic: n }) : s); } }}
                                            onFocus={e => (e.target as HTMLInputElement).select()}
                                        />
                                        <input
                                            type="number"
                                            min={1}
                                            step={1}
                                            className="input"
                                            placeholder="Legendary threshold"
                                            value={editing.pityTimerThresholdLegendary ?? ''}
                                            onChange={e => { const v = e.target.value; if (v === '') { setEditing(s => s ? ({ ...s, pityTimerThresholdLegendary: undefined }) : s); return; } const n = Math.floor(Number(v)); if (!Number.isFinite(n) || n <= 0) { setEditing(s => s ? ({ ...s, pityTimerThresholdLegendary: undefined }) : s); } else { setEditing(s => s ? ({ ...s, pityTimerThresholdLegendary: n }) : s); } }}
                                            onFocus={e => (e.target as HTMLInputElement).select()}
                                        />
                                        <input
                                            type="number"
                                            min={1}
                                            step={1}
                                            className="input"
                                            placeholder="Exalted threshold"
                                            value={editing.pityTimerThresholdExalted ?? ''}
                                            onChange={e => { const v = e.target.value; if (v === '') { setEditing(s => s ? ({ ...s, pityTimerThresholdExalted: undefined }) : s); return; } const n = Math.floor(Number(v)); if (!Number.isFinite(n) || n <= 0) { setEditing(s => s ? ({ ...s, pityTimerThresholdExalted: undefined }) : s); } else { setEditing(s => s ? ({ ...s, pityTimerThresholdExalted: n }) : s); } }}
                                            onFocus={e => (e.target as HTMLInputElement).select()}
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-2 mt-4">
                                    <My_button label="Save" handleClick={handleSave} />
                                    <My_button label="Close" handleClick={() => setEditing(null)} />
                                </div>
                            </div>

                            <div>
                                <h4 className="font-semibold">Card pool</h4>
                                <div className="mb-2">
                                    {!allowAddToPool && editing?.id === 0 ? (
                                        <div className="p-3 mb-3 border rounded bg-yellow-900/30 text-sm border-yellow-700">
                                            <p className="mb-2">It is recommended that you first create a card pack without adding cards, then make cards and add them to this pack. Adding cards to this pack's pool will remove them from its current pack.</p>
                                            <button className="small-btn" onClick={() => setAllowAddToPool(true)}>I understand</button>
                                        </div>
                                    ) : null}

                                    <div className="flex items-center gap-2">
                                        <select className="input" value={selectedCardToAdd ?? ''} onChange={e => setSelectedCardToAdd(e.target.value ? Number(e.target.value) : null)} disabled={!allowAddToPool}>
                                            <option value="">Select card to add</option>
                                            {allCards
                                                .filter(c => !pool.some(p => p.id === c.id))
                                                .sort((a, b) => a.id - b.id)
                                                .map(c => (
                                                    <option key={c.id} value={c.id}>{c.name} (id:{c.id})</option>
                                                ))}
                                        </select>
                                        <button className="small-btn ml-2" onClick={handleAddCardToPack} disabled={!allowAddToPool}>Add</button>
                                    </div>
                                </div>

                                <div className="max-h-64 overflow-auto border rounded p-2">
                                    {pool.map(c => (
                                        <div key={c.id} className="flex justify-between items-center py-1">
                                            <div>{c.name} (id:{c.id})</div>
                                            <div><button className="small-btn" onClick={() => handleRemoveCard(c.id)}>Remove</button></div>
                                        </div>
                                    ))}
                                </div>

                                <h4 className="font-semibold mt-4">Rarity probabilities</h4>
                                <div className="grid grid-cols-5 gap-2 mt-2">
                                    <div className="flex flex-col items-center">
                                        <label className="text-xs text-mutedForeground mb-1">Common %</label>
                                        <input
                                            type="number"
                                            min={0}
                                            max={100}
                                            step={1}
                                            className="input w-full text-center"
                                            value={probabilities.commonPercentage ?? 0}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                const v = Number(e.target.value);
                                                const n = Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
                                                setProbabilities(p => ({ ...p, commonPercentage: n }));
                                            }}
                                        />
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <label className="text-xs text-mutedForeground mb-1">Rare %</label>
                                        <input
                                            type="number"
                                            min={0}
                                            max={100}
                                            step={1}
                                            className="input w-full text-center"
                                            value={probabilities.rarePercentage ?? 0}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                const v = Number(e.target.value);
                                                const n = Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
                                                setProbabilities(p => ({ ...p, rarePercentage: n }));
                                            }}
                                        />
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <label className="text-xs text-mutedForeground mb-1">Epic %</label>
                                        <input
                                            type="number"
                                            min={0}
                                            max={100}
                                            step={1}
                                            className="input w-full text-center"
                                            value={probabilities.epicPercentage ?? 0}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                const v = Number(e.target.value);
                                                const n = Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
                                                setProbabilities(p => ({ ...p, epicPercentage: n }));
                                            }}
                                        />
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <label className="text-xs text-mutedForeground mb-1">Legendary %</label>
                                        <input
                                            type="number"
                                            min={0}
                                            max={100}
                                            step={1}
                                            className="input w-full text-center"
                                            value={probabilities.legendaryPercentage ?? 0}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                const v = Number(e.target.value);
                                                const n = Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
                                                setProbabilities(p => ({ ...p, legendaryPercentage: n }));
                                            }}
                                        />
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <label className="text-xs text-mutedForeground mb-1">Exalted %</label>
                                        <input
                                            type="number"
                                            min={0}
                                            max={100}
                                            step={1}
                                            className="input w-full text-center"
                                            value={probabilities.exaltedPercentage ?? 0}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                const v = Number(e.target.value);
                                                const n = Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
                                                setProbabilities(p => ({ ...p, exaltedPercentage: n }));
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className={`mt-2 text-sm font-semibold text-center ${(probabilities.commonPercentage + probabilities.rarePercentage + probabilities.epicPercentage + probabilities.legendaryPercentage + probabilities.exaltedPercentage) === 100 ? 'text-green-500' : 'text-red-500'}`}>
                                    Sum: {probabilities.commonPercentage + probabilities.rarePercentage + probabilities.epicPercentage + probabilities.legendaryPercentage + probabilities.exaltedPercentage}% {(probabilities.commonPercentage + probabilities.rarePercentage + probabilities.epicPercentage + probabilities.legendaryPercentage + probabilities.exaltedPercentage) === 100 ? '\u2713' : '(must be 100%)'}
                                </div>

                            </div>
                        </div>

                    </div>
                </div>
            )}

            {modalInfo && (
                <MessageModal
                    title={modalInfo.title}
                    message={modalInfo.message}
                    type={modalInfo.type}
                    onClose={() => setModalInfo(null)}
                />
            )}

        </div>
    );
}
