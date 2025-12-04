import "./App.css";
import { My_button } from "./Components/Interactable_Components/Button";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import './index.css';
import { ThemeToggle } from "./Components/Interactable_Components/ThemeToggle";
import { useAuth } from "./Components/Context/AuthContext";
import React from "react";
import { useCoins } from "./Components/Context/CoinContext";
import Clicker from './Components/Pages/Clicker';

export default function App() {

  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { forceSync } = useCoins();
  const location = useLocation();

  const handleLogin = (event: React.MouseEvent<HTMLButtonElement>) => {
    navigate('/auth/login');
  }

  const handleRegister = (event: React.MouseEvent<HTMLButtonElement>) => {
    navigate('/auth/register');
  }

  const handleLogout = async () => {
    await forceSync();
    logout();
    navigate('/');
  };
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex items-center justify-between p-10">
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <span className="text-foreground">Hello, {user?.userName}</span>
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
          <My_button label='Home' handleClick={() => navigate('/')} />
          {isAuthenticated && (
            <>
              <My_button label='Shop' handleClick={() => navigate('shop')} />
              <My_button label='Pack Inventory' handleClick={() => navigate('pack-inventory')} />
              <My_button label='Card Collection' handleClick={() => navigate('card-collection')} />
            </>
          )}
          <ThemeToggle />
        </div>
      </div>

      {location.pathname === '/' && isAuthenticated ? <Clicker /> : null}
      <Outlet />
    </div>
  )
}
