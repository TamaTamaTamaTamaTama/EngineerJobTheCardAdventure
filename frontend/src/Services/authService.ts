const API_BASE_URL = "http://localhost:5000";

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
    token: string;
    email: string;
    username: string;
    expiration: string;
}

export interface ApiError {
    message: string;
    statusCode: number;
}

class AuthService {
    private baseUrl = `${API_BASE_URL}/api/auth`;

    async register(userData: RegisterDto): Promise<{ message: string }> {
        const response = await fetch(`${this.baseUrl}/register`, {
            method: "POST",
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

        const authResponse: AuthResponse = await response.json();
        
        this.setToken(authResponse.token);
        
        return authResponse;
    }

    logout(): void {
        this.clearToken();
    }

    private token: string | null = null;

    setToken(token: string): void {
        this.token = token;
    }

    getToken(): string | null {
        return this.token;
    }

    clearToken(): void {
        this.token = null;
    }

    isAuthenticated(): boolean {
        return this.token !== null;
    }

    getAuthHeader(): { Authorization: string } | {} {
        const token = this.getToken();
        return token ? { Authorization: `Bearer ${token}` } : {};
    }
}

export const authService = new AuthService();