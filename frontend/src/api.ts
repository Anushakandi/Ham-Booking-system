import axios from 'axios';
import type { AuthResponse, Booking, BookingPayload, Service, ServicePayload, User } from './types';

interface ApiErrorResponse {
  message?: string;
  title?: string;
  errors?: Record<string, string[]>;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ham-booking-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authApi = {
  login: async (email: string, password: string) =>
    (await api.post<AuthResponse>('/auth/login', { email, password })).data,
  register: async (name: string, email: string, password: string) =>
    (await api.post<AuthResponse>('/auth/register', { name, email, password })).data,
};

export const servicesApi = {
  list: async () => (await api.get<Service[]>('/services')).data,
  create: async (payload: ServicePayload) => (await api.post<Service>('/services', payload)).data,
  remove: async (id: number) => api.delete(`/services/${id}`),
};

export const bookingsApi = {
  list: async () => (await api.get<Booking[]>('/bookings')).data,
  create: async (payload: BookingPayload) => (await api.post<Booking>('/bookings', payload)).data,
  update: async (id: number, payload: BookingPayload) => (await api.put<Booking>(`/bookings/${id}`, payload)).data,
  remove: async (id: number) => api.delete(`/bookings/${id}`),
};

export const usersApi = {
  list: async () => (await api.get<User[]>('/users')).data,
};

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const validationErrors = error.response?.data?.errors;
    if (validationErrors) {
      const entries = Object.entries(validationErrors);
      const specificEntries = entries.filter(([field]) => field.toLowerCase() !== 'request');
      const relevantEntries = specificEntries.length > 0 ? specificEntries : entries;
      const details = relevantEntries.flatMap(([field, messages]) => {
        const fieldName = (field.replace(/^\$\.?/, '').split('.').pop() ?? field)
          .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
          .replace(/^./, (character) => character.toUpperCase());
        return messages.map((message) =>
          `${fieldName || 'Request'}: ${message.includes('could not be converted') ? 'Invalid value.' : message}`,
        );
      });
      if (details.length > 0) return details.join(' ');
    }

    return error.response?.data?.message ?? error.response?.data?.title ?? error.message;
  }
  return error instanceof Error ? error.message : 'Something went wrong.';
}
