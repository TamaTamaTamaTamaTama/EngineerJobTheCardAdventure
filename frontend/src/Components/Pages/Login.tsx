import React from "react";

import { useNavigate } from "react-router-dom";
import { My_button } from "../Interactable_Components/Button";
import { My_input } from "../Interactable_Components/Input";
import { ApiError, authService } from "../../Services/authService";

export default function LoginPage() {

    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [error, setError] = React.useState("");
    const [loading, setLoading] = React.useState(false);

    const navigate = useNavigate();


    React.useEffect(() => {
        console.log("LoginPage mounted");
        console.log("Current API_BASE_URL:", "http://localhost:5000");
    }, []);


    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log("handleRegister function called");
        setError("");
        console.log("=== LOGIN STARTED ===");
        console.log("Form data:", { email, password });
        if (!email || !password) {
            setError("All fields are required");
            return;
        }

        setLoading(true);

        try {
            console.log("Making API call to:", "http://localhost:5000/api/auth/login");

            const response = await authService.login({
                email,
                password
            });

            console.log("Login successful:", response);
            navigate('/');
        }
        catch (err: any) {
            const apiError = err as ApiError;
            if (apiError.statusCode === 401) {
                setError("Invalid email or password");
            }
            else {
                setError(apiError.message || "Login failed");
            }

            console.error("Login error:", err);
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
            </form>

        </div>
    )
}   
