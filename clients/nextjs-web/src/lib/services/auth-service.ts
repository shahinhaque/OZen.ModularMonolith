import { apiRequest, tokenStorage } from '@/lib/api-client';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  UserProfile
} from '@/types/api';

export const authService = {
  async login(payload: LoginRequest): Promise<AuthResponse> {
    const res = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    tokenStorage.saveSession(res);
    return res;
  },

  async register(payload: RegisterRequest): Promise<AuthResponse> {
    const res = await apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    tokenStorage.saveSession(res);
    return res;
  },

  async getMe(): Promise<UserProfile> {
    return apiRequest<UserProfile>('/auth/me');
  },

  async logout(): Promise<void> {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      if (refreshToken) {
        await apiRequest<void>('/auth/revoke', {
          method: 'POST',
          body: JSON.stringify({ refreshToken })
        });
      }
    } catch {
      /* ignore revoke error */
    } finally {
      tokenStorage.clearSession();
    }
  }
};
