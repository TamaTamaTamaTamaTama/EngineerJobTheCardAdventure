import { useNavigate } from 'react-router-dom';
import { My_button } from '../Interactable_Components/Button';

export default function AdminPanel() {
    const navigate = useNavigate();

    return (
        <div className="p-10">
            <h1 className="text-3xl font-bold mb-4">Admin Panel</h1>
            <p className="mb-6">Welcome to the Admin Panel. Here you can manage the application.</p>

            <div className="flex flex-wrap gap-3">
                <My_button label="Manage Cards" handleClick={() => navigate('/admin/cards')} />
                <My_button label="Create Card" handleClick={() => navigate('/admin/create-card')} />
                <My_button label="Manage Packs" handleClick={() => navigate('/admin/packs')} />
                <My_button label="Manage Upgrades" handleClick={() => navigate('/admin/upgrades')} />
            </div>
        </div>
    );
}