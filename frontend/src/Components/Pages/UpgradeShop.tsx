import { useEffect, useState } from "react";
import { useAuth } from "../Context/AuthContext";
import { useNavigate } from 'react-router-dom';
import { useStats } from "../Context/StatContext";
import { upgradeServiceInstance } from "../../Services/upgradeService";
import { AllUpgrades } from "../Types/upgrade.types";
import { My_button } from "../Interactable_Components/Button";
import MessageModal from "../Interactable_Components/MessageModal";

export function UpgradeShop() {
    const [upgradeList, setUpgradeList] = useState<AllUpgrades>();
    const auth = useAuth();
    const { statState, statDisplay, overlay, incrementCoins, incrementProgress, reload: reloadStats } = useStats();
    const [modalInfo, setModalInfo] = useState<{ title: string; message: string; type: 'success' | 'error' } | null>(null);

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

    const navigate = useNavigate();

    const handleUpgradeBuy = async (upgradeId: number) => {
        if (!auth.isAuthenticated) {
            navigate('/auth/register');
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

                setModalInfo({ title: 'Purchase Successful', message: resp.message || 'Upgrade purchased successfully!', type: 'success' });
            } else {
                setModalInfo({ title: 'Purchase Failed', message: resp.message || 'Purchase failed', type: 'error' });
            }
        } catch (e: any) {
            console.error('Purchase error', e);
            setModalInfo({ title: 'Error', message: e?.message || 'Purchase failed', type: 'error' });
        }
    };

    return (
        <div>
            <div>
                <h1 className="page-title">Upgrades</h1>

                <div className="section-info">
                    <p className="mb-2">You currently gain <strong>{statDisplay.goldPerClick}</strong> coins per click and <strong>{statDisplay.progressPerClick}%</strong> progress per click.</p>
                    <p className="mb-2">Total coins: <strong>{statState.totalCoins.toLocaleString()}</strong>{overlay.pendingCoins > 0 && (<span> + {overlay.pendingCoins.toLocaleString()} (pending)</span>)}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {["Gold", "Progress"].map((type) => (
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
                                    const affordable = (statState.totalCoins ?? 0) >= (up.cost ?? 0);
                                    return (
                                        <div key={idx} className="upgrade-item">
                                            <div className="flex-between">
                                                <div>
                                                    <div className="font-medium">{up.name} {owned && <span className="text-sm text-green-400">(Owned)</span>}</div>
                                                    <div className="muted-desc">{up.description}</div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="cost">{(up.cost ?? 0).toLocaleString()} coins</div>
                                                    <My_button
                                                        label={owned ? 'Owned' : (!affordable ? 'Too expensive' : 'Buy')}
                                                        handleClick={() => void handleUpgradeBuy(up.id)}
                                                        disabled={owned || !affordable}
                                                        className="mt-2"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                        </div>
                    ))}
                </div>
            </div>

            {modalInfo && (
                <MessageModal
                    title={modalInfo.title}
                    message={modalInfo.message}
                    type={modalInfo.type}
                    onClose={() => setModalInfo(null)}
                />
            )}
        </div>
    )
}
