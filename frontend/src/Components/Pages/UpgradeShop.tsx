import { useEffect, useState } from "react";
import { useAuth } from "../Context/AuthContext";
import { upgradeServiceInstance } from "../../Services/upgradeService";
import { AllUpgrades } from "../Types/upgrade.types";
import { My_button } from "../Interactable_Components/Button";

export function UpgradeShop() {
    const [upgradeList, setUpgradeList] = useState<AllUpgrades>();
    const auth = useAuth();

    useEffect(() => {
        const fetchUpgrades = async () => {
            try {
                const upgrades = await upgradeServiceInstance.getAllUpgrades();
                setUpgradeList(upgrades);
            } catch (error) {
                console.error("Error fetching upgrades:", error);
            }
        };

        fetchUpgrades();
    }, []);

    const handleUpgradeBuy = async (upgradeId: number) => {
        if (!auth.isAuthenticated) {
            alert('Please log in to purchase upgrades');
            return;
        }

        try {
            const resp = await upgradeServiceInstance.purchaseUpgrade(upgradeId);
            if (resp.success) {

                try {
                    const r = await fetch('/api/auth/validate', { method: 'GET', credentials: 'include' });
                    if (r.ok) {
                        const user = await r.json();
                        auth.login(user);
                    }
                } catch (e) {
                    console.warn('Failed to refresh user after purchase', e);
                }


                try {
                    const upgrades = await upgradeServiceInstance.getAllUpgrades();
                    setUpgradeList(upgrades);
                } catch (e) {
                    console.warn('Failed to refresh upgrades', e);
                }

                alert(resp.message || 'Purchase successful');
            } else {
                alert(resp.message || 'Purchase failed');
            }
        } catch (e: any) {
            console.error('Purchase error', e);
            alert(e?.message || 'Purchase failed');
        }
    };

    return (
        <div>
            <div>
                <h1>You currently gain {useAuth().user?.goldPerClick} gold per click and {useAuth().user?.progressPerClick}% progress per click.</h1>

                <table className="table-auto border-collapse border border-gray-300 w-full text-left">
                    <thead>
                        <tr className="bg-gray-200">
                            <th className="border border-gray-300 px-2 py-1">Name</th>
                            <th className="border border-gray-300 px-2 py-1">Cost</th>
                            <th className="border border-gray-300 px-2 py-1">Description</th>
                            <th className="border border-gray-300 px-2 py-1">Buy</th>
                        </tr>
                    </thead>
                    <tbody>
                        {upgradeList?.upgrades?.map((u) => (
                            <tr key={u.upgrade.id} className="hover:bg-gray-100">
                                <td className="border border-gray-300 px-2 py-1">{u.upgrade.name}</td>
                                <td className="border border-gray-300 px-2 py-1">{u.upgrade.cost}</td>
                                <td className="border border-gray-300 px-2 py-1">{u.upgrade.description}</td>
                                <td className="border border-gray-300 px-2 py-1">
                                    <My_button
                                        label={u.isOwned ? 'Owned' : 'Buy'}
                                        handleClick={() => handleUpgradeBuy(u.upgrade.id)}
                                        disabled={u.isOwned}
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>

                </table>
            </div>

        </div>
    )
}