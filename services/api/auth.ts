import { Platform } from 'react-native';
import type {
  ForgotPasswordRequest,
  LoginRequest,
  MessageResponse,
  RegisterRequest,
  TokenResponse,
  UserPublic,
} from '@/packages/shared/src/types/auth';
import { apiRequest } from '@/services/api/client';

export interface ProfileUpdatePayload {
  full_name?: string;
  bio?: string;
  avatar_url?: string;
}

export const authApi = {
  register(payload: RegisterRequest): Promise<TokenResponse> {
    return apiRequest<TokenResponse>('/auth/register', {
      method: 'POST',
      body: payload,
    });
  },

  login(payload: LoginRequest): Promise<TokenResponse> {
    return apiRequest<TokenResponse>('/auth/login', {
      method: 'POST',
      body: {
        ...payload,
        device_info: payload.device_info ?? `${Platform.OS}-client`,
      },
    });
  },

  logout(refreshToken: string): Promise<MessageResponse> {
    return apiRequest<MessageResponse>('/auth/logout', {
      method: 'POST',
      body: { refresh_token: refreshToken },
    });
  },

  forgotPassword(payload: ForgotPasswordRequest): Promise<MessageResponse> {
    return apiRequest<MessageResponse>('/auth/forgot-password', {
      method: 'POST',
      body: payload,
    });
  },

  getMe(): Promise<UserPublic> {
    return apiRequest<UserPublic>('/users/me', {
      method: 'GET',
      authenticated: true,
    });
  },

  updateMe(payload: ProfileUpdatePayload): Promise<UserPublic> {
    return apiRequest<UserPublic>('/users/me', {
      method: 'PATCH',
      body: payload,
      authenticated: true,
    });
  },

  updateInterests(interests: string[]): Promise<UserPublic> {
    return apiRequest<UserPublic>('/users/me/interests', {
      method: 'PUT',
      body: { interests },
      authenticated: true,
    });
  },
};
