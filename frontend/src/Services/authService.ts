export interface RegisterDto {
    username: string;
    email: string;
    password: string;
}

export interface LoginDto {
    email: string;
    password: string;
}

export interface AuthResponse {
    email: string;
    username: string;
    expiration: string;
}

export interface ApiError {
    message: string;
    statusCode: number;
}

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
        await fetch(`${this.baseUrl}/logout`, {
            method: "POST",
            credentials: "include", 
        });
    }
}

export const authService = new AuthService();