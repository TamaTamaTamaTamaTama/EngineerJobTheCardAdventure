import React, { useState } from 'react'
import { useStats } from '../Context/StatContext'
import { UpgradeShop } from './UpgradeShop'

export default function Clicker() {
    const [showShop, setShowShop] = useState(false)
    const { statState, statDisplay, overlay, incrementCoins, incrementProgress, flushLocalOverlay, secondsLeft, isProgressLocked } = useStats()

    const clickGold = () => {
        incrementCoins(statDisplay.goldPerClick ?? 1);
    }

    const clickProgress = () => {
        if (isProgressLocked) return;
        incrementProgress(statDisplay.progressPerClick ?? 1);
    }

    return (
        <div className={`flex flex-col items-center ${showShop ? 'justify-start' : 'justify-center'} ${showShop ? 'min-h-full' : 'min-h-screen'} p-8`} style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}>
            <div className={`grid grid-cols-2 gap-16 ${showShop ? 'mb-4' : 'mb-8'}`}>
                <div>
                    <h1 className="text-6xl font-bold mb-8">
                        {statState.totalCoins.toLocaleString()}
                        {overlay.pendingCoins > 0 && (
                            <span className="text-2xl font-medium"> + {overlay.pendingCoins.toLocaleString()} (pending)</span>
                        )}
                        {overlay.pendingCoins > 0 && secondsLeft > 0 && (
                            <div className="text-sm text-gray-400">Auto-save in: {secondsLeft}s</div>
                        )}
                    </h1>
                    <button className="btn-primary" onClick={clickGold}>Click me!</button>
                    <button className="ml-3 btn-secondary" onClick={() => void flushLocalOverlay(true)}>Save pending</button>
                </div>
                <div>
                    <div className="mb-4">
                        <h1 className="text-4xl font-bold mb-4">When you reach 100% you will unlock a random CardPack!</h1>
                        <div className="text-6xl font-bold mb-4">{Math.floor(statDisplay.currentProgress)}%</div>
                        <div className="text-sm text-gray-400 mb-2">Progress per click: {statDisplay.progressPerClick ?? statState.progressPerClick}%</div>
                        <div className="w-80 sm:w-96 bg-gray-200 rounded-full h-6 overflow-hidden" style={{ backgroundColor: 'var(--muted)' }}>
                            <div className="h-full rounded-full transition-all duration-500 ease-linear" style={{ backgroundColor: 'var(--primary)', width: `${statDisplay.currentProgress}%` }} />
                        </div>
                    </div>
                    <button className="btn-primary" onClick={clickProgress} disabled={isProgressLocked}>
                        {isProgressLocked ? 'Locked — awaiting award' : 'Click me!'}
                    </button>
                    <button className="ml-4 btn-secondary" onClick={() => setShowShop(v => !v)}>{showShop ? 'Close Upgrade Shop' : 'Open Upgrade Shop'}</button>
                </div>
            </div>
            {showShop && <div className="mt-4 p-4 rounded border w-full max-w-5xl"><UpgradeShop /></div>}
        </div>
    )
}