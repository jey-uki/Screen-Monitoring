'use client';

export interface UserInfo {
  userId: string;
  email: string;
  role: string;
}

export function getUserFromToken(): UserInfo | null {
  if (typeof window === 'undefined') return null;
  
  const token = localStorage.getItem('token');
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      userId: payload.userId || '',
      email: payload.email || '',
      role: payload.role || '',
    };
  } catch {
    return null;
  }
}

