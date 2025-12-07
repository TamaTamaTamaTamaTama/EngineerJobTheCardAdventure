import { useNavigate } from 'react-router-dom';
import { My_button } from '../Interactable_Components/Button';
import { statServiceInstance } from '../../Services/statService';
import { useStats } from '../Context/StatContext';
import React, { useState } from 'react';

export default function AdminPanel() {
    const navigate = useNavigate();
    const { reload } = useStats();
    const [isGranting, setIsGranting] = useState(false);

    return (
        <div className="p-10">
            <h1 className="text-3xl font-bold mb-4">Admin Panel</h1>
            <p className="mb-6">Welcome to the Admin Panel. Here you can manage the application.</p>

            <div className="flex flex-wrap gap-3">
                <My_button label="Manage Cards" handleClick={() => navigate('/admin/cards')} />
                <My_button label="Create Card" handleClick={() => navigate('/admin/create-card')} />
                <My_button label="Manage Packs" handleClick={() => navigate('/admin/packs')} />
                <My_button label="Manage Upgrades" handleClick={() => navigate('/admin/upgrades')} />
                <My_button label="Grant 100k Gold & 100k Premium to me" disabled={isGranting} handleClick={async () => {
                    try {
                        setIsGranting(true);
                        await statServiceInstance.grantAdminCurrency();
                        await reload();
                        alert('Grant successful — your balance has been updated.');
                    } catch (e) {
                        console.error('Grant failed', e);
                        alert('Grant failed. See console for details.');
                    } finally {
                        setIsGranting(false);
                    }
                }} />
            </div>
        </div>
    );
}