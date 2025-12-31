import React from 'react';
import { My_button } from './Button';

type Props = {
    title: string;
    message: string;
    type?: 'success' | 'error' | 'info';
    onClose: () => void;
};

export default function MessageModal({ title, message, type = 'info', onClose }: Props) {
    const titleColor = type === 'success' ? 'var(--primary)' : type === 'error' ? 'var(--destructive)' : 'var(--card-foreground)';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80">
            <div className="panel rounded-lg shadow-lg p-8 w-11/12 max-w-md" style={{ borderColor: 'var(--border)', borderWidth: '2px' }}>
                <h2 className="text-2xl font-bold mb-4 text-center" style={{ color: titleColor }}>{title}</h2>
                <div className="text-center mb-6" style={{ color: 'var(--card-foreground)' }}>
                    {message}
                </div>
                <div className="flex justify-center">
                    <My_button label="Close" handleClick={onClose} />
                </div>
            </div>
        </div>
    );
}
