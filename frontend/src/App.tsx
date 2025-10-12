import "./App.css";
import { My_button } from "./Components/Interactable_Components/Button";
import { Outlet, useNavigate } from "react-router-dom";
import './index.css';
import { ThemeToggle } from "./Components/Interactable_Components/ThemeToggle";
import { useAuth } from "./Components/Context/AuthContext";
import { authService } from "./Services/authService";

export default function App() {

  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogin = (event: React.MouseEvent<HTMLButtonElement>) => {
    navigate('/auth/login');
  }

  const handleRegister = (event: React.MouseEvent<HTMLButtonElement>) => {
    navigate('/auth/register');
  }

  const handleLogout = async () => {
    await authService.logout();
    logout();
    navigate('/');
  };
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex flex-row items-center justify-end p-10 gap-5">
        <My_button label='Home' handleClick={() => navigate('/')} />

        {isAuthenticated ? (
          <>
            <span className="text-foreground">Hello, {user?.userName}</span>
            <My_button label='Logout' handleClick={handleLogout} />
          </>
        ) : (
          <>
            <My_button label='Login' handleClick={() => navigate('/auth/login')} />
            <My_button label='Register' handleClick={() => navigate('/auth/register')} />
          </>
        )}
        <ThemeToggle />
      </div>

      <Outlet />
    </div>
  )
}
