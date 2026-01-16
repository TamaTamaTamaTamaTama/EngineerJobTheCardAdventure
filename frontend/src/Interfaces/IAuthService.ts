import { RegisterDto, LoginDto, AuthResponse, User } from "../Components/DTOs/auth.types";

export interface IAuthService {
    register(userData: RegisterDto): Promise<{ message: string }>;
    login(credentials: LoginDto): Promise<AuthResponse>;
    logout(): Promise<void>;
    validate(): Promise<User | null>;
}

