export interface UserPublic {
  id: string;
  full_name: string;
  username: string;
  email: string;
  bio: string | null;
  avatar_url: string | null;
  interests: string[];
  created_at: string;
}

export interface RegisterRequest {
  full_name: string;
  username: string;
  email: string;
  password: string;
  accepted_terms: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
  device_info?: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: 'bearer';
  expires_in: number;
  user: UserPublic;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface MessageResponse {
  message: string;
}
