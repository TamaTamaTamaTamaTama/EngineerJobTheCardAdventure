import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CardPack } from '../Types/cardpack.types';

export default function IndividualPack() {
    const { Name } = useParams<{ Name?: string }>();
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [pack, setPack] = useState<CardPack | null>(null);

    useEffect(() => {
        let mounted = true;
        const fetchPack = async () => {
            if (!Name) {
                setNotFound(true);
                setLoading(false);
                return;
            }

            setLoading(true);
            setError(null);

            try {
                const encoded = encodeURIComponent(Name);
                const res = await fetch(`/api/CardPack/by-normalized/${encoded}`, { credentials: 'include' });
                if (res.status === 404) {
                    if (!mounted) return;
                    setNotFound(true);
                    return;
                }
                if (!res.ok) {
                    const text = await res.text();
                    throw new Error(text || 'Failed to fetch pack');
                }

                const data = await res.json();
                if (!mounted) return;
                setPack(data as CardPack);
            } catch (err: any) {
                if (!mounted) return;
                setError(err?.message || 'Failed to load pack');
            } finally {
                if (!mounted) return;
                setLoading(false);
            }
        };

        fetchPack();

        return () => { mounted = false; };
    }, [Name]);

    if (loading) return <div className="p-4">Loading pack…</div>;
    if (notFound) return <div className="p-4">404 — Pack not found</div>;
    if (error) return <div className="p-4 text-red-600">Error: {error}</div>;
    if (!pack) return <div className="p-4">No data</div>;

    return (
        <div className="p-4">
            <h1 className="text-3xl font-bold mb-4">{pack.name}</h1>
            {pack.imagePath && <img src={pack.imagePath} alt={`${pack.name} cover`} className="w-64 h-64 object-cover mb-4" />}
            <p className="mb-2">Price: {pack.price}</p>
            <p className="mb-4">{pack.description}</p>

            <section>
                <h2 className="font-semibold mb-2">Pack details</h2>
                <ul className="list-disc ml-6">
                    <li>Cards inside: {pack.cardsInside}</li>
                    <li>Available: {pack.isAvailable ? 'Yes' : 'No'}</li>
                </ul>
            </section>
        </div>
    );
}