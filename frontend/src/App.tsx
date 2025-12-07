import "./App.css";
import { My_button } from "./Components/Interactable_Components/Button";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import './index.css';
import { ThemeToggle } from "./Components/Interactable_Components/ThemeToggle";
import { useAuth } from "./Components/Context/AuthContext";
import { useFlushOnNavigate } from './Components/Context/useFlushOnNavigate';
import { useStats } from './Components/Context/StatContext';
import React from "react";
import { useRef, useState, useEffect } from 'react';
import Clicker from './Components/Pages/Clicker';

export default function App() {

  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const { flushLocalOverlay, statDisplay, reload: reloadStats, overlay } = useStats();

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

  function AdminNavDropdown({ navigate }: { navigate: (path: string) => void }) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
      function onDoc(e: MouseEvent) {
        if (!ref.current) return;
        if (!ref.current.contains(e.target as Node)) setOpen(false);
      }
      document.addEventListener('click', onDoc);
      return () => document.removeEventListener('click', onDoc);
    }, []);

    const handleNavigate = (path: string) => {
      setOpen(false);
      navigate(path);
    };

    return (
      <div className="relative" ref={ref}>
        <button className="px-3 py-1 rounded bg-secondary hover:bg-secondary/80" onClick={() => setOpen((v) => !v)}>
          Admin only Navigation ▾
        </button>
        {open && (
          <div className="absolute right-0 mt-2 w-56 bg-card border rounded shadow-lg z-50">
            <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/admin/cards')}>Manage Cards</button>
            <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/admin/create-card')}>Create Card</button>
            <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/admin/packs')}>Manage Packs</button>
            <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/admin/upgrades')}>Manage Upgrades</button>
          </div>
        )}
      </div>
    );
  }

  function UserNavDropdown({ navigate }: { navigate: (path: string) => void }) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
      function onDoc(e: MouseEvent) {
        if (!ref.current) return;
        if (!ref.current.contains(e.target as Node)) setOpen(false);
      }
      document.addEventListener('click', onDoc);
      return () => document.removeEventListener('click', onDoc);
    }, []);

    const handleNavigate = (path: string) => {
      setOpen(false);
      navigate(path);
    };

    return (
      <div className="relative" ref={ref}>
        <button className="px-3 py-1 rounded bg-secondary hover:bg-secondary/80" onClick={() => setOpen((v) => !v)}>
          Menu ▾
        </button>
        {open && (
          <div className="absolute right-0 mt-2 w-56 bg-card border rounded shadow-lg z-50">
            <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/')}>Home</button>
            <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/clicker')}>Clicker</button>
            <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/shop')}>Shop</button>
            <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/pack-inventory')}>Pack Inventory</button>
            <button className="w-full text-left px-4 py-2 hover:bg-accent/20" onClick={() => handleNavigate('/card-collection')}>Card Collection</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex items-center justify-between p-10">
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <span className="text-foreground">Hello, {user?.userName}</span>
              <div className="ml-4 text-sm text-foreground">Coins: <strong>{(statDisplay.totalCoins ?? 0).toLocaleString()}</strong></div>
              <div className="ml-4 text-sm text-foreground">Dust: <strong>{(statDisplay.premiumCurrency ?? 0).toLocaleString()}</strong></div>
              {isAdmin && (
                <div>
                  You are now logged in as an Administrator.
                </div>
              )}
              <My_button label='Logout' handleClick={handleLogout} />
            </>
          ) : (
            <>
              <My_button label='Login' handleClick={handleLogin} />
              <My_button label='Register' handleClick={handleRegister} />
            </>
          )}
        </div>

        <div className="flex items-center gap-6">
          <My_button label="Home" handleClick={() => navigate('/')} />
          {isAuthenticated ? (
            isAdmin ? (
              <>
                <AdminNavDropdown navigate={navigate} />
                <UserNavDropdown navigate={navigate} />
              </>
            ) : (
              <UserNavDropdown navigate={navigate} />
            )
          ) : (
            null
          )}
          <ThemeToggle />
        </div>

      </div>



      {location.pathname === '/' && !isAdmin ? <Clicker /> : null}
      {location.pathname === '/' && isAuthenticated && isAdmin ? (() => { navigate('/admin'); return null; })() : null}
      <Outlet />
    </div>
  )
}
