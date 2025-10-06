import React from "react";

import { useNavigate } from "react-router-dom";
import { My_button } from "../Interactable_Components/Button";
import { My_input } from "../Interactable_Components/Input";

export default function RegisterPage() {

    const [username, setUsername] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [email, setEmail] = React.useState("");
    const [repeatpassword, setRepeatPassword] = React.useState("");

    const navigate = useNavigate();

    const ComparePasswords = (value: string) => {
        setRepeatPassword(value);
        if (value !== password) {
            console.log("Passwords do not match");
        }
        else {
            console.log("Passwords match");
        }
    }

    return (
        <div className="flex flex-col gap-4 max-w-md mx-auto mt-10">
            <My_input
                label="Username"
                type="text"
                value={username}
                onChange={setUsername}
                placeholder="Your username"
                required
            />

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

            <My_input
                label="Confirm password"
                type="password"
                value={repeatpassword}
                onChange={ComparePasswords}
                placeholder="Repeat your password"
                required
            />

            <My_button label="Register" handleClick={() => console.log("Registering", { username, email, password, repeatpassword })} />

            <My_button label="I already have an account" handleClick={() => navigate('/auth/login')} />

        </div>
    )
}