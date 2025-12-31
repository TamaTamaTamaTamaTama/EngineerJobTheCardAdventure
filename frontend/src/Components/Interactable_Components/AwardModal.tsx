import React from 'react';
import { CardPack } from '../Types/cardpack.types';
import { My_button } from './Button';

type Props = {
    pack: CardPack;
    onClose: () => void;
    onGoToInventory?: () => void;
};

export default function AwardModal({ pack, onClose, onGoToInventory }: Props) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80">
            <div className="panel rounded-lg shadow-lg p-8 w-11/12 max-w-lg" style={{ borderColor: 'var(--border)', borderWidth: '2px' }}>
                <h2 className="text-3xl font-bold mb-6 text-center" style={{ color: 'var(--primary)' }}>You unlocked a {pack.name} pack!</h2>
                <div className="flex flex-col items-center">
                    <img
                        src={'http://localhost:5000/Images/CardPackCovers/' + (pack.imagePath ?? 'placeholder.jpg')}
                        alt={pack.name}
                        className="w-40 h-40 object-contain rounded mb-4"
                    />
                    <div className="text-center">
                        {pack.description && <div className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{pack.description}</div>}
                    </div>
                </div>

                <div className="mt-8 flex gap-4 justify-center">
                    <My_button label="Close" handleClick={onClose} />
                    {onGoToInventory && <My_button label="Go to Inventory" handleClick={onGoToInventory} />}
                </div>
            </div>
        </div>
    );
}
