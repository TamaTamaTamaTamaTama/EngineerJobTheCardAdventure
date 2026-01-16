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
    roles?: string[];
}

export interface ApiError {
    message: string;
    statusCode: number;
}

export interface User {
    id: string;
    email: string;
    userName: string;
    roles?: string[];
}

export interface AuthContextType {
    user: User | null;
    login: (user: User) => void;
    logout: () => void;
    isAuthenticated: boolean;
    isAdmin: boolean;
}