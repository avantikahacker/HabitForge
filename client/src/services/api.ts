/// <reference types="vite/client" />
import axios from 'axios';
import { AuthResponse, User, Habit, Achievement, UserStats, ToggleResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: add auth token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('habitforge_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: handle auth failures
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token if invalid/expired and not already on login page
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        localStorage.removeItem('habitforge_token');
        localStorage.removeItem('habitforge_user');
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: async (data: { email: string; username: string; password: string }): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    return response.data;
  },
  login: async (data: { email: string; password: string }): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    return response.data;
  },
  getMe: async (): Promise<{ user: User }> => {
    const response = await apiClient.get<{ user: User }>('/auth/me');
    return response.data;
  },
};

// Habits API
export const habitsApi = {
  getAll: async (): Promise<{ habits: Habit[]; today: string }> => {
    const response = await apiClient.get<{ habits: Habit[]; today: string }>('/habits');
    return response.data;
  },
  create: async (data: Partial<Habit>): Promise<{ message: string; habit: Habit }> => {
    const response = await apiClient.post<{ message: string; habit: Habit }>('/habits', data);
    return response.data;
  },
  update: async (id: number, data: Partial<Habit>): Promise<{ message: string; habit: Habit }> => {
    const response = await apiClient.put<{ message: string; habit: Habit }>(`/habits/${id}`, data);
    return response.data;
  },
  delete: async (id: number): Promise<{ message: string }> => {
    const response = await apiClient.delete<{ message: string }>(`/habits/${id}`);
    return response.data;
  },
  toggle: async (id: number, date?: string): Promise<ToggleResponse> => {
    const response = await apiClient.post<ToggleResponse>(`/habits/${id}/toggle`, { date });
    return response.data;
  },
};

// Achievements API
export const achievementsApi = {
  getAll: async (): Promise<{ achievements: Achievement[]; totalCount: number; unlockedCount: number }> => {
    const response = await apiClient.get<{ achievements: Achievement[]; totalCount: number; unlockedCount: number }>('/achievements');
    return response.data;
  },
};

// User API
export const userApi = {
  getStats: async (): Promise<{ user: User; stats: UserStats }> => {
    const response = await apiClient.get<{ user: User; stats: UserStats }>('/user/stats');
    return response.data;
  },
  updateProfile: async (data: { username: string }): Promise<{ message: string; user: User }> => {
    const response = await apiClient.put<{ message: string; user: User }>('/user/profile', data);
    return response.data;
  },
};
