import { RegisterDto, LoginDto, AuthResponse, ApiError, User } from "../Components/Types/auth.types";
import {IAuthService} from "../Interfaces/IAuthService";
import { getCookie } from "./cookieService";

class AuthService implements IAuthService {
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

    async validate(): Promise<User | null> {
        const response = await fetch(`${this.baseUrl}/validate`, {
            method: "GET",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (!response.ok) {
            if (response.status === 401) return null;
            const errorText = await response.text();
            throw {
                message: errorText || "Validate failed",
                statusCode: response.status,
            } as ApiError;
        }

        return await response.json() as User;
    }
}

export const authServiceInstance = new AuthService();