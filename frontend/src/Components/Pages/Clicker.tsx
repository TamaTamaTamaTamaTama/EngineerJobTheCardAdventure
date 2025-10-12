import { useEffect } from "react";
import { My_button } from "../Interactable_Components/Button";
import { useCoins } from '../Context/CoinContext';
import { useAuth } from "../Context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Clicker() {
    const { coinState, earnCoins, isLoading } = useCoins();
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!isAuthenticated && !isLoading) {
            navigate('/auth/login');
        }
    }, [isAuthenticated, isLoading, navigate]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p>Loading...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p>Redirecting to login...</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-8">
            <h1 className="text-6xl font-bold mb-8">
                {coinState.displayCoins.toLocaleString()}
            </h1>

            {coinState.pendingCoins > 0 && (
                <p className="text-sm text-gray-500 mb-4">
                    {coinState.pendingCoins} coins pending sync
                    {coinState.isSyncing && ' (syncing...)'}
                </p>
            )}

            <My_button
                label="Click me!"
                handleClick={() => earnCoins(1)}
            />

            <div className="mt-8 p-4 bg-gray-100 rounded text-sm">
                <p>DEBUG, DELETE LATER</p>
                <p>Synced: {coinState.totalCoins}</p>
                <p>Pending: {coinState.pendingCoins}</p>
                <p>Total: {coinState.displayCoins}</p>
            </div>
        </div>
    );
}