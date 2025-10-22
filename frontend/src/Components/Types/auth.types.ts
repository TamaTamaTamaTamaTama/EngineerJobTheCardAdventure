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