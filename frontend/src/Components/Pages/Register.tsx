import React from "react";

import { useNavigate } from "react-router-dom";
import { My_button } from "../Interactable_Components/Button";
import { My_input } from "../Interactable_Components/Input";
import { authService, ApiError } from "../../Services/authService";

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
            console.log("Passwords do not match");
            setPasswordsMatch(false);
        }
        else {
            console.log("Passwords match");
            setPasswordsMatch(true);
        }
    }

    React.useEffect(() => {
        console.log("RegisterPage mounted");
        console.log("Current API_BASE_URL:", "http://localhost:5000");
    }, []);

    const handlePasswordChange = (value: string) => {
        setPassword(value);
        if (repeatpassword && value !== repeatpassword) {
            console.log("Passwords do not match");
            setPasswordsMatch(false);
        } else {
            console.log("Passwords match");
            setPasswordsMatch(true);
        }
    }

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log("handleRegister function called");
        setError("");
        console.log("=== REGISTRATION STARTED ===");
        console.log("Form data:", { username, email, password, repeatpassword });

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

        console.log("Form submitted with data:", { username, email, password });

        setLoading(true);

        try {
            console.log("Making API call to:", "http://localhost:5000/api/user");
            const result = await authService.register({
                username,
                email,
                password
            });

            console.log("Backend response:", result);
            console.log("User registered successfully");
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
        <form onSubmit={handleRegister} className="flex flex-col gap-4 max-w-md mx-auto mt-10">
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

            {error && <div className="text-red-500 text-sm">{error}</div>}
            {!passwords_match && <div className="text-red-500 text-sm">Passwords do not match</div>}
            <My_button
                type="submit"
                label={loading ? "Registering..." : "Register"}
            />

            <My_button
                type="button"
                label="I already have an account"
                handleClick={() => navigate('/auth/login')}
            />
        </form>
    )
}
