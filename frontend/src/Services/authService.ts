import { RegisterDto, LoginDto, AuthResponse, ApiError } from "../Components/Types/auth.types";
import { getCookie } from "./csrf";

class AuthService {
    private baseUrl = `/api/auth`;

    async register(userData: RegisterDto): Promise<{ message: string }> {
        const response = await fetch(`${this.baseUrl}/register`, {
            method: "POST",
            credentials: "include", 
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(userData),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw {
                message: errorText || "Registration failed",
                statusCode: response.status,
            } as ApiError;
        }

        return await response.json();
    }

    async login(credentials: LoginDto): Promise<AuthResponse> {
        const response = await fetch(`${this.baseUrl}/login`, {
            method: "POST",
            credentials: "include", 
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(credentials),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw {
                message: errorText || "Login failed",
                statusCode: response.status,
            } as ApiError;
        }

        return await response.json();
    }

    async logout(): Promise<void> {
        const xsrf = getCookie('XSRF-TOKEN');
        await fetch(`${this.baseUrl}/logout`, {
            method: "POST",
            credentials: "include",
            headers: {
                ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {})
            }
        });
    }
}

export const authServiceInstance = new AuthService();