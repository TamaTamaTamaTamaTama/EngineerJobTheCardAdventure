import React, { useEffect, useState } from 'react';
import { AllUpgrades, Upgrade } from '../Types/upgrade.types';
import { upgradeServiceInstance } from '../../Services/upgradeService';

export default function AdminUpgrades() {
    const [upgrades, setUpgrades] = useState<Upgrade[]>([]);
    const [loading, setLoading] = useState(false);
    const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
    const [form, setForm] = useState<{ id?: number; update: 'Gold' | 'Progress'; impact: number; cost: number }>({ update: 'Gold', impact: 1, cost: 0 });
    const [generatedName, setGeneratedName] = useState<string>("+1 Gold per click.");
    const [generatedDescription, setGeneratedDescription] = useState<string>("You will gain +1 Gold per click.");
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchList();
    }, []);

    useEffect(() => {
        const impact = form.impact ?? 1;
        if (form.update === 'Gold') {
            setGeneratedName(`+${impact} Gold per click.`);
            setGeneratedDescription(`You will gain +${impact} Gold per click.`);
        } else {
            setGeneratedName(`+${impact}% per click.`);
            setGeneratedDescription(`You will gain +${impact}% Progress per click.`);
        }
    }, [form.update, form.impact]);

    async function fetchList() {
        setLoading(true);
        try {
            const all = await upgradeServiceInstance.getAllUpgrades();
            const list = all.upgrades.map(u => u.upgrade);
            setUpgrades(list);
        } catch (e: any) {
            setError(e?.message || String(e));
        } finally {
            setLoading(false);
        }
    }

    function resetForm() {
        setForm({ update: 'Gold', impact: 1, cost: 0 });
        setEditing(false);
        setError(null);
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        try {
            const payload = { name: generatedName, description: generatedDescription, update: form.update, impact: form.impact, cost: form.cost };
            if (editing && form.id) {
                await upgradeServiceInstance.updateUpgrade(form.id, payload);
            } else {
                await upgradeServiceInstance.createUpgrade(payload);
            }
            await fetchList();
            resetForm();
        } catch (err: any) {
            setError(err?.message || String(err));
        }
    }

    function startEdit(u: Upgrade) {
        setForm({ id: u.id, update: u.update, impact: u.impact, cost: u.cost });
        setEditing(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const handleDelete = (id: number) => {
        setConfirmDeleteId(id);
    };

    const performDelete = async (id: number) => {
        setConfirmDeleteId(null);
        try {
            await upgradeServiceInstance.deleteUpgrade(id);
            setUpgrades(prev => prev.filter(p => p.id !== id));
        } catch (err: any) {
            setError(err?.message || String(err));
        }
    };

    return (
        <div className="p-4">
            <h2 className="text-2xl font-semibold mb-4">Admin - Manage Upgrades</h2>

            <form onSubmit={handleSubmit} className="mb-6 p-4 border border-border rounded bg-card">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium">Name</label>
                        <input value={generatedName} readOnly className="input mt-1 block w-full" />
                        <label className="block text-sm font-medium mt-2">Description Preview</label>
                        <textarea value={generatedDescription} readOnly className="input mt-1 block w-full h-20 text-sm" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium">Type</label>
                        <select value={form.update} onChange={e => setForm({ ...form, update: e.target.value as any })} className="input mt-1 block w-full">
                            <option value="Gold">Gold</option>
                            <option value="Progress">Progress</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium">Impact</label>
                        <input
                            type="number"
                            min={1}
                            value={form.impact}
                            onChange={e => setForm({ ...form, impact: Number(e.target.value) || 0 })}
                            onFocus={e => (e.target as HTMLInputElement).select()}
                            className="input mt-1 block w-full"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium">Cost</label>
                        <input
                            type="number"
                            min={0}
                            value={form.cost}
                            onChange={e => setForm({ ...form, cost: Number(e.target.value) || 0 })}
                            onFocus={e => (e.target as HTMLInputElement).select()}
                            className="input mt-1 block w-full"
                        />
                    </div>
                </div>

                <div className="mt-4">
                    <button type="submit" className="btn-primary px-4 py-2 rounded mr-2">{editing ? 'Update' : 'Create'}</button>
                    <button type="button" onClick={resetForm} className="small-btn px-4 py-2 rounded">Cancel</button>
                </div>
                {error && <div className="mt-2 text-red-600">{error}</div>}
            </form>

            <div>
                {confirmDeleteId !== null && (
                    <div className="fixed inset-0 z-60 flex items-center justify-center">
                        <div className="absolute inset-0 bg-black/60" onClick={() => setConfirmDeleteId(null)} />
                        <div className="relative bg-card text-foreground p-6 w-full max-w-md mx-auto rounded shadow-lg">
                            <h3 className="font-bold mb-2">Confirm Delete</h3>
                            <p className="mb-4">Are you sure you want to delete this upgrade? This action cannot be undone.</p>
                            <div className="flex justify-end gap-2">
                                <button className="small-btn" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
                                <button className="small-btn bg-red-600 text-white" onClick={() => performDelete(confirmDeleteId!)}>Delete</button>
                            </div>
                        </div>
                    </div>
                )}
                <h3 className="text-lg font-medium mb-2">Existing Upgrades</h3>
                {loading ? <div>Loading...</div> : (
                    <table className="min-w-full border">
                        <thead>
                            <tr className="bg-muted">
                                <th className="p-2 text-left">Name</th>
                                <th className="p-2 text-left">Type</th>
                                <th className="p-2 text-right">Impact</th>
                                <th className="p-2 text-right">Cost</th>
                                <th className="p-2 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {upgrades.map(u => (
                                <tr key={u.id} className="border-t">
                                    <td className="p-2">
                                        <div className="font-medium">{u.name}</div>
                                        <div className="muted-desc text-sm">{u.description}</div>
                                    </td>
                                    <td className="p-2">{u.update}</td>
                                    <td className="p-2 text-right">{u.impact}</td>
                                    <td className="p-2 text-right">{u.cost}</td>
                                    <td className="p-2 text-center">
                                        <button onClick={() => startEdit(u)} className="mr-2 px-2 py-1 bg-yellow-400 rounded">Edit</button>
                                        <button onClick={() => handleDelete(u.id)} className="px-2 py-1 bg-red-500 text-white rounded">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
