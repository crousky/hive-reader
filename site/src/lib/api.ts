import type { AuthResponse, UpdateSettingsRequest, UpdateSettingsResponse } from '@hive-reader/shared';

const API_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:7071/api';

export async function callAuthCallback(googleId: string, email: string): Promise<AuthResponse & { token?: string }> {
  const response = await fetch(`${API_URL}/authCallback`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ googleId, email }),
  });

  return await response.json();
}

export async function checkAuth(token: string): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/checkAuth`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  return await response.json();
}

export async function getSettings(token: string): Promise<any> {
  const response = await fetch(`${API_URL}/getSettings`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  return await response.json();
}

export async function updateSettings(token: string, data: UpdateSettingsRequest): Promise<UpdateSettingsResponse> {
  const response = await fetch(`${API_URL}/updateSettings`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  return await response.json();
}
