import React, { useState } from 'react'
import { useStats } from '../Context/StatContext'
import { UpgradeShop } from './UpgradeShop'
import { useAuth } from '../Context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Clicker() {
    const [showShop, setShowShop] = useState(false)
    const { statState, statDisplay, overlay, incrementCoins, incrementProgress, flushLocalOverlay, secondsLeft, isProgressLocked } = useStats()
    const auth = useAuth();
    const navigate = useNavigate();

    const clickGold = () => {
        if (!auth.isAuthenticated) {
            navigate('/auth/register');
            return;
        }
        incrementCoins(statDisplay.goldPerClick ?? 1);
    }

    const clickProgress = () => {
        if (!auth.isAuthenticated) {
            navigate('/auth/register');
            return;
        }
        if (isProgressLocked) return;
        incrementProgress(statDisplay.progressPerClick ?? 1);
    }

    return (
        <div className={`clicker-root`} style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)', justifyContent: showShop ? 'flex-start' : 'center', minHeight: showShop ? 'auto' : '100vh' }}>
            <div className={`clicker-grid`} style={{ marginBottom: showShop ? '1rem' : '2rem' }}>
                <div>
                    <h1 className="big-number">
                        {statState.totalCoins.toLocaleString()}
                        {overlay.pendingCoins > 0 && (
                            <span className="text-2xl font-medium"> + {overlay.pendingCoins.toLocaleString()} (pending)</span>
                        )}
                        {overlay.pendingCoins > 0 && secondsLeft > 0 && (
                            <div className="muted-progress-text">Auto-save in: {secondsLeft}s</div>
                        )}
                    </h1>
                    <button className="btn-primary" onClick={clickGold}>Click me!</button>
                    <button className="ml-3 btn-secondary" onClick={() => void flushLocalOverlay(true)}>Save pending</button>
                </div>
                <div>
                    <div className="mb-4">
                        <h1 className="text-4xl font-bold mb-4">When you reach 100% you will unlock a random CardPack!</h1>
                        <div className="text-6xl font-bold mb-4">{Math.floor(statDisplay.currentProgress)}%</div>
                        <div className="muted-progress-text mb-2">Progress per click: {statDisplay.progressPerClick ?? statState.progressPerClick}%</div>
                        <div className="progress-container" style={{ backgroundColor: 'var(--muted)' }}>
                            <div className="progress-fill" style={{ width: `${statDisplay.currentProgress}%` }} />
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