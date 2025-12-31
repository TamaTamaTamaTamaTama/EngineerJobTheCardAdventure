import React from "react";

import { useNavigate } from "react-router-dom";
import { My_button } from "../Interactable_Components/Button";
import { My_input } from "../Interactable_Components/Input";
import { authServiceInstance } from "../../Services/authService";
import { ApiError } from "../Types/auth.types";

export default function RegisterPage() {

    const [username, setUsername] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [email, setEmail] = React.useState("");
    const [repeatpassword, setRepeatPassword] = React.useState("");
    const [error, setError] = React.useState("");
    const [loading, setLoading] = React.useState(false);
    const [passwords_match, setPasswordsMatch] = React.useState(true);
    const navigate = useNavigate();

    const ComparePasswords = (value: string) => {
        setRepeatPassword(value);
        if (value !== password) {
            setPasswordsMatch(false);
        }
        else {
            setPasswordsMatch(true);
        }
    }


    const handlePasswordChange = (value: string) => {
        setPassword(value);
        if (repeatpassword && value !== repeatpassword) {
            setPasswordsMatch(false);
        } else {
            setPasswordsMatch(true);
        }
    }

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!username || !email || !password || !repeatpassword) {
            setError("All fields are required");
            return;
        }

        if (password !== repeatpassword) {
            setError("Passwords do not match");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters long");
            return;
        }

        setLoading(true);

        try {
            const result = await authServiceInstance.register({
                username,
                email,
                password
            });
            navigate('/auth/login');
        } catch (err) {
            console.error("Registration failed:", err);
            const apiError = err as ApiError;
            if (apiError.statusCode === 409) {
                setError(apiError.message);
            } else if (apiError.statusCode === 400) {
                setError("Invalid input. Please check your information.");
            } else {
                setError("Registration failed. Please check console for details.");
            }
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="panel w-full max-w-sm p-6 rounded-lg shadow-lg">
                <h2 className="text-xl font-bold mb-6 text-center" style={{ color: 'var(--card-foreground)' }}>Register</h2>
                <form onSubmit={handleRegister} className="flex flex-col gap-4">
                    <My_input
                        label="Username"
                        type="text"
                        value={username}
                        onChange={setUsername}
                        placeholder="Your username"
                        required
                        name="username"
                    />

                    <My_input
                        label="Email"
                        type="email"
                        value={email}
                        onChange={setEmail}
                        placeholder="Your Email"
                        required
                        name="email"
                    />

                    <My_input
                        label="Password"
                        type="password"
                        value={password}
                        onChange={handlePasswordChange}
                        placeholder="Your password"
                        required
                        name="password"
                    />

                    <My_input
                        label="Confirm password"
                        type="password"
                        value={repeatpassword}
                        onChange={ComparePasswords}
                        placeholder="Repeat your password"
                        required
                        name="confirmPassword"
                    />

                    {error && <div className="text-red-400 text-sm">{error}</div>}
                    {!passwords_match && <div className="text-red-400 text-sm">Passwords do not match</div>}

                    <My_button
                        type="submit"
                        label={loading ? "Registering..." : "Register"}
                    />

                    <My_button
                        type="button"
                        label="I already have an account"
                        handleClick={() => navigate('/auth/login')}
                        className="w-full"
                    />
                </form>
            </div>
        </div>
    )
}
