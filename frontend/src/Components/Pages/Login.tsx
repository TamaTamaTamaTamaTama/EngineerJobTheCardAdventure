import React from "react";

import { useNavigate } from "react-router-dom";
import { My_button } from "../Interactable_Components/Button";
import { My_input } from "../Interactable_Components/Input";

export default function LoginPage() {

    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const navigate = useNavigate();
    const handleSubmit = () => {
        console.log("Submitting", { email, password });
    }

    return (
        <div className="flex flex-col gap-4 max-w-md mx-auto mt-10">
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
            <My_button label="Login" handleClick={handleSubmit} />

            <My_button label="I don't have an account yet" handleClick={() => navigate('/auth/register')} />


        </div>
    )
}   
