import React, { useState, useRef, useEffect } from 'react';
import { cardPackServiceInstance } from '../../Services/cardPackService';
import { statServiceInstance } from '../../Services/statService';
import { useStats } from '../Context/StatContext';
import { CardPack } from '../Types/cardpack.types';

export function AdminNavDropdown({ navigate, disabled }: { navigate: (path: string) => void, disabled?: boolean }) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        function onDoc(e: MouseEvent) {
            if (!ref.current) return;
            if (!ref.current.contains(e.target as Node)) setOpen(false);
        }
        document.addEventListener('click', onDoc);
        return () => document.removeEventListener('click', onDoc);
    }, []);

    const handleNavigate = (path: string) => {
        setOpen(false);
        navigate(path);
    };

    return (
        <div className="relative" ref={ref}>
            <button className={`px-3 py-1 rounded bg-secondary ${disabled ? 'opacity-50 pointer-events-none' : 'hover:bg-secondary/80'}`} onClick={() => { if (disabled) return; setOpen((v) => !v) }}>
                Admin only Navigation ▾
            </button>
            {open && (
                <div className="absolute right-0 mt-2 w-56 bg-card border rounded shadow-lg z-50">
                    <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/admin/cards')}>Manage Cards</button>
                    <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/admin/create-card')}>Create Card</button>
                    <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/admin/packs')}>Manage Packs</button>
                    <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/admin/upgrades')}>Manage Upgrades</button>
                </div>
            )}
        </div>
    );
}

export function ExpansionDropdown({ navigate, disabled }: { navigate: (path: string) => void, disabled?: boolean }) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement | null>(null);
    const [packs, setPacks] = useState<CardPack[] | null>(null);

    useEffect(() => {
        function onDoc(e: MouseEvent) {
            if (!ref.current) return;
            if (!ref.current.contains(e.target as Node)) setOpen(false);
        }
        document.addEventListener('click', onDoc);
        return () => document.removeEventListener('click', onDoc);
    }, []);

    const handleNavigate = (path: string) => {
        setOpen(false);
        navigate(path);
    };

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const all = await cardPackServiceInstance.getAllPacks();
                if (!mounted) return;
                setPacks(all.filter(p => p.isAvailable));
            } catch (e) {
                console.warn('Failed to load packs for ExpansionDropdown', e);
            }
        })();
        return () => { mounted = false; };
    }, []);

    return (
        <div className="relative" ref={ref}>
            <button className={`px-3 py-1 rounded bg-secondary ${disabled ? 'opacity-50 pointer-events-none' : 'hover:bg-secondary/80'}`} onClick={() => { if (disabled) return; setOpen((v) => !v) }}>
                Expansions ▾
            </button>
            {open && (
                <div className="absolute right-0 mt-2 w-56 bg-card border rounded shadow-lg z-50">
                    {packs && packs.length > 0 ? (
                        packs.map(p => (
                            <button key={p.id} className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate(`/shop/${encodeURIComponent(p.normalizedName)}`)}>
                                {p.name}
                            </button>
                        ))
                    ) : (
                        <div className="p-4">No expansions</div>
                    )}
                </div>
            )}
        </div>
    );
}

export function UserNavDropdown({ navigate, disabled, isAdmin }: { navigate: (path: string) => void, disabled?: boolean, isAdmin?: boolean }) {
    const [open, setOpen] = useState(false);
    const [isGranting, setIsGranting] = useState(false);
    const ref = useRef<HTMLDivElement | null>(null);
    const { reload } = useStats();

    useEffect(() => {
        function onDoc(e: MouseEvent) {
            if (!ref.current) return;
            if (!ref.current.contains(e.target as Node)) setOpen(false);
        }
        document.addEventListener('click', onDoc);
        return () => document.removeEventListener('click', onDoc);
    }, []);

    const handleNavigate = (path: string) => {
        setOpen(false);
        navigate(path);
    };

    const handleGrant = async () => {
        try {
            setIsGranting(true);
            await statServiceInstance.grantAdminCurrency();
            await reload();
            setOpen(false);
        } catch (e) {
            console.error('Grant failed', e);
        } finally {
            setIsGranting(false);
        }
    };

    return (
        <div className="relative" ref={ref}>
            <button className={`px-3 py-1 rounded bg-secondary ${disabled ? 'opacity-50 pointer-events-none' : 'hover:bg-secondary/80'}`} onClick={() => { if (disabled) return; setOpen((v) => !v) }}>
                User Navigation ▾
            </button>
            {open && (
                <div className="absolute right-0 mt-2 w-56 bg-card border rounded shadow-lg z-50">
                    <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/clicker')}>Clicker</button>
                    <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/shop')}>Shop</button>
                    <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/pack-inventory')}>Pack Inventory</button>
                    <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/card-collection')}>Card Collection</button>

                    {isAdmin && (
                        <>
                            <div className="border-t border-border my-1" />
                            <div className="px-4 py-1 text-xs text-foreground/50 uppercase tracking-wide">Coins & Dust</div>
                            <button
                                className={`w-full text-left px-4 py-2 hover:bg-accent/20 ${isGranting ? 'opacity-50' : ''}`}
                                onClick={handleGrant}
                                disabled={isGranting}
                            >
                                {isGranting ? 'Granting...' : 'Grant 100k Coins & Premium'}
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

