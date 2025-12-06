import React from 'react';
import { CardPack } from '../Types/cardpack.types';

type Props = {
    pack: CardPack;
    onClose: () => void;
};

export default function AwardModal({ pack, onClose }: Props) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-11/12 max-w-md">
                <h2 className="text-2xl font-bold mb-4">You unlocked a pack!</h2>
                <div className="flex items-center">
                    <img src={'http://localhost:5000/Images/CardPackCovers/' + (pack.imagePath ?? 'placeholder.jpg')} alt={pack.name} className="w-24 h-24 object-cover rounded mr-4" />
                    <div>
                        <div className="text-lg font-semibold">{pack.name}</div>
                        {pack.description && <div className="text-sm text-gray-600 dark:text-gray-300">{pack.description}</div>}
                    </div>
                </div>

                <div className="mt-6 text-right">
                    <button className="btn-primary" onClick={onClose}>Close</button>
                </div>
            </div>
        </div>
    );
}
