import { useEffect, useState } from "react";
import { useAuth } from "../Context/AuthContext";
import { inventoryServiceInstance } from "../../Services/upgradeService";
import { AllUpgrades } from "../Types/upgrade.types";
import { My_button } from "../Interactable_Components/Button";


function handleUpgradeBuy(upgradeId: number) {
    console.log("Buying upgrade with ID:", upgradeId);
}

export function UpgradeShop() {
    const [upgradeList, setUpgradeList] = useState<AllUpgrades>();

    useEffect(() => {
        const fetchUpgrades = async () => {
            try {
                const upgrades = await inventoryServiceInstance.getAllUpgrades();
                setUpgradeList(upgrades);
            } catch (error) {
                console.error("Error fetching upgrades:", error);
            }
        };

        fetchUpgrades();
    }, []);

    return (
        <div>
            <div>
                <h1>You currently gain {useAuth().user?.goldPerClick} gold per click.</h1>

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
                            <tr key={u.id} className="hover:bg-gray-100">
                                <td className="border border-gray-300 px-2 py-1">{u.name}</td>
                                <td className="border border-gray-300 px-2 py-1">{u.cost}</td>
                                <td className="border border-gray-300 px-2 py-1">{u.description}</td>
                                <td className="border border-gray-300 px-2 py-1">
                                    <My_button
                                        label="Buy"
                                        handleClick={() => handleUpgradeBuy(u.id)}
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