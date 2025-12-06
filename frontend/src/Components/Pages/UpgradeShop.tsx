import { useEffect, useState } from "react";
import { useAuth } from "../Context/AuthContext";
import { useStats } from "../Context/StatContext";
import { upgradeServiceInstance } from "../../Services/upgradeService";
import { AllUpgrades } from "../Types/upgrade.types";
import { My_button } from "../Interactable_Components/Button";

export function UpgradeShop() {
    const [upgradeList, setUpgradeList] = useState<AllUpgrades>();
    const auth = useAuth();
    const { statState, statDisplay, overlay, incrementCoins, incrementProgress, reload: reloadStats } = useStats();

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

                try {
                    await reloadStats();
                } catch (e) {
                    console.warn('Failed to reload stats after purchase', e);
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
                <h1 className="page-title">Upgrades</h1>

                <div className="section-info">
                    <p className="mb-2">You currently gain <strong>{statDisplay.goldPerClick}</strong> gold per click and <strong>{statDisplay.progressPerClick}%</strong> progress per click.</p>
                    <p className="mb-2">Total coins: <strong>{statState.totalCoins.toLocaleString()}</strong>{overlay.pendingCoins > 0 && (<span> + {overlay.pendingCoins.toLocaleString()} (pending)</span>)}</p>
                </div>

                <div className="grid-3">
                    {["Gold", "Progress", "Unlock"].map((type) => (
                        <div key={type} className="panel">
                            <h2 className="panel-title">{type} Upgrades</h2>
                            {upgradeList?.upgrades?.filter(u => (u.upgrade as any).update === type).length === 0 && (
                                <div className="muted">No upgrades available</div>
                            )}
                            {upgradeList?.upgrades
                                ?.filter(u => (u.upgrade as any).update === type)
                                .slice()
                                .sort((a, b) => ((a.upgrade as any).cost ?? 0) - ((b.upgrade as any).cost ?? 0))
                                .map((entry, idx) => {
                                    const up = entry.upgrade as any;
                                    const owned = entry.isOwned;
                                    const affordable = (statDisplay.totalCoins ?? 0) >= (up.cost ?? 0);
                                    return (
                                        <div key={idx} className="upgrade-item">
                                            <div className="flex-between">
                                                <div>
                                                    <div className="font-medium">{up.name} {owned && <span className="text-sm text-green-400">(Owned)</span>}</div>
                                                    <div className="muted-desc">{up.description}</div>
                                                    <div className="impact">Impact: {up.impact}</div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="cost">{(up.cost ?? 0).toLocaleString()} gold</div>
                                                    <button
                                                        className="btn-primary mt-2"
                                                        disabled={owned || !affordable}
                                                        onClick={() => void handleUpgradeBuy(up.id)}
                                                    >
                                                        {owned ? 'Owned' : (!affordable ? 'Too expensive' : 'Buy')}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}