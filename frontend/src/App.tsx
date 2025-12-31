import "./App.css";
import { My_button } from "./Components/Interactable_Components/Button";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import './index.css';

import { useAuth } from "./Components/Context/AuthContext";
import { useFlushOnNavigate } from './Components/Context/useFlushOnNavigate';
import { useStats } from './Components/Context/StatContext';
import React from "react";
import { AdminNavDropdown, UserNavDropdown, ExpansionDropdown } from "./Components/Interactable_Components/Dropdowns";
import Clicker from './Components/Pages/Clicker';

export default function App() {

  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const { flushLocalOverlay, statDisplay, statState, overlay, reload: reloadStats, isLockoutActive, lockoutSeconds } = useStats();

  React.useEffect(() => {
    const handler = () => {
      void reloadStats().catch(() => { });
    };
    window.addEventListener('statUpdated', handler as EventListener);
    return () => window.removeEventListener('statUpdated', handler as EventListener);
  }, [reloadStats]);

  const handleLogin = (event: React.MouseEvent<HTMLButtonElement>) => {
    navigate('/auth/login');
  }

  const handleRegister = (event: React.MouseEvent<HTMLButtonElement>) => {
    navigate('/auth/register');
  }

  const handleLogout = async () => {
    try {
      await flushLocalOverlay(true);
    } catch (e) {
      console.warn('Flush on logout failed', e);
    }
    await logout();
    navigate('/');
  };
  useFlushOnNavigate();



  function UserBasicButtons() {
    return (
      <div className="flex items-center gap-4">
        <My_button label='Shop' handleClick={() => navigate('/shop')} disabled={isLockoutActive} />
        <My_button label='Pack Inventory' handleClick={() => navigate('/pack-inventory')} disabled={isLockoutActive} />
        <My_button label='Card Collection' handleClick={() => navigate('/card-collection')} disabled={isLockoutActive} />
      </div>

    )
  }



  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex items-center justify-between p-6 mb-4" style={{ backgroundColor: 'var(--card)', borderBottom: '2px solid var(--border)' }}>
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <span className="text-foreground">Hello, {user?.userName}</span>
              <div className="ml-4 text-sm px-3 py-1 rounded font-semibold" style={{ backgroundColor: '#eab308', color: '#000' }}>Coins: <strong>{(statState.totalCoins ?? 0).toLocaleString()}</strong></div>
              {overlay.pendingCoins > 0 && (
                <My_button label="Save pending" handleClick={() => void flushLocalOverlay(true)} />
              )}
              <div className="ml-4 text-sm px-3 py-1 rounded font-semibold" style={{ backgroundColor: '#9333ea', color: '#fff' }}>Dust: <strong>{(statDisplay.premiumCurrency ?? 0).toLocaleString()}</strong></div>
              {isAdmin && (
                <div>
                  You are now logged in as an Administrator.
                </div>
              )}
              <My_button label='Logout' handleClick={handleLogout} />
              {isLockoutActive && (
                <div className="ml-4 text-sm text-foreground">Lockout: <strong>{lockoutSeconds}s</strong></div>
              )}
            </>
          ) : (
            <>
              <My_button label='Login' handleClick={handleLogin} />
              <My_button label='Register' handleClick={handleRegister} />
            </>
          )}
        </div>

        <div className="flex items-center gap-6">
          <My_button label="Home" handleClick={() => navigate('/')} disabled={isLockoutActive} />
          {isAuthenticated ? (
            isAdmin ? (
              <>
                <AdminNavDropdown navigate={navigate} disabled={isLockoutActive} />
                <UserNavDropdown navigate={navigate} disabled={isLockoutActive} />
                <ExpansionDropdown navigate={navigate} disabled={isLockoutActive} />
              </>
            ) : (
              <> <UserBasicButtons />
                <ExpansionDropdown navigate={navigate} disabled={isLockoutActive} />
              </>

            )
          ) : (
            null
          )}

        </div>

      </div>



      {location.pathname === '/' && !isAdmin ? <Clicker /> : null}
      {location.pathname === '/' && isAuthenticated && isAdmin ? (() => { navigate('/admin'); return null; })() : null}
      <Outlet />
    </div>
  )
}
