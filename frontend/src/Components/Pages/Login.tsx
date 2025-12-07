import React from "react";
import { useNavigate } from "react-router-dom";
import { My_button } from "../Interactable_Components/Button";
import { My_input } from "../Interactable_Components/Input";
import { authServiceInstance } from "../../Services/authService";
import { useAuth } from "../Context/AuthContext";
import { ApiError } from "../Types/auth.types";

export default function LoginPage() {
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [error, setError] = React.useState("");
    const [loading, setLoading] = React.useState(false);

    const navigate = useNavigate();
    const { login } = useAuth();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!email || !password) {
            setError("All fields are required");
            return;
        }

        setLoading(true);

        try {
            const response = await authServiceInstance.login({
                email,
                password
            });


            login({
                id: '',
                email: response.email,
                userName: response.username,
                roles: response.roles ?? []
            });

            navigate('/');
        } catch (err: any) {
            const apiError = err as ApiError;
            if (apiError.statusCode === 401) {
                setError("Invalid email or password");
            } else {
                setError(apiError.message || "Login failed");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col gap-4 max-w-md mx-auto mt-10">
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
                <My_input
                    label="Email"
                    type="email"
                    value={email}
                    onChange={setEmail}
                    placeholder="Your Email"
                    required
                />

                <My_input
                    label="Password"
                    type="password"
                    value={password}
                    onChange={setPassword}
                    placeholder="Your password"
                    required
                />

                {error && <div className="text-red-500 text-sm">{error}</div>}

                <My_button label={loading ? "Logging in..." : "Login"} type="submit" />

                <My_button label="I don't have an account yet" handleClick={() => navigate('/auth/register')} />
                <div className="flex flex-col mt-4 text-lg">
                    <span className="text-foreground">VERY OBVIOUS DEBUG STUFF DELETE LATER</span>
                    <span className="text-foreground">test@example.com Test123! </span>
                    <span className="text-foreground">admin@local mCCh@N1c0de! </span>

                </div>

            </form>
        </div>
    );
}