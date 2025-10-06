import "./App.css";
import { My_button } from "./Components/Interactable_Components/Button";
import { Outlet, useNavigate } from "react-router-dom";
import './index.css';
import { ThemeToggle } from "./Components/Interactable_Components/ThemeToggle";

export default function App() {

  const navigate = useNavigate();

  const handleLogin = (event: React.MouseEvent<HTMLButtonElement>) => {
    navigate('/auth/login');
  }

  const handleRegister = (event: React.MouseEvent<HTMLButtonElement>) => {
    navigate('/auth/register');
  }
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex flex-row items-center justify-end p-10 gap-5">
        <My_button label='Home' handleClick={() => navigate('/')} />
        <My_button label='Login' handleClick={handleLogin} />
        <My_button label='Register' handleClick={handleRegister} />
        <ThemeToggle />
      </div>

      <Outlet />
    </div>
  )
}
