import { useNavigate } from 'react-router-dom';
import React from 'react';

const adminTiles = [
    { label: 'Manage Cards', path: '/admin/cards' },
    { label: 'Card Creator', path: '/admin/create-card' },
    { label: 'Manage Packs', path: '/admin/packs' },
    { label: 'Manage Upgrades', path: '/admin/upgrades' },
];

export default function AdminPanel() {
    const navigate = useNavigate();

    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] p-8">
            <h1 className="text-3xl font-bold mb-2 text-center">Admin Panel</h1>

            <div className="grid grid-cols-2 gap-6 max-w-lg w-full">
                {adminTiles.map((tile) => (
                    <button
                        key={tile.path}
                        onClick={() => navigate(tile.path)}
                        className="aspect-square flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-border bg-card hover:bg-accent/20 hover:border-accent transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105"
                    >
                        <span className="text-lg font-semibold text-center px-2">{tile.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}
