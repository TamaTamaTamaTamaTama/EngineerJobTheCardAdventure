import { Link } from 'react-router-dom';

const backendBase = (process.env.REACT_APP_API_BASE || "http://localhost:5000").replace(/\/$/, "");

export default function ErrorPage() {
    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center gap-4 p-8">
            <h1 className="text-3xl font-bold">You seem lost, traveller</h1>
            <p className="text-mutedForeground">The page you're looking for doesn't exist.</p>
            <Link to="/" className="px-4 py-2 bg-primary text-black rounded hover:opacity-90 transition">
                Home
            </Link>
            <img src={`${backendBase}/Images/CardsSplashArt/timeless-artifacts-340.jpg`} alt="home-page-missing" />
        </div>
    );
}