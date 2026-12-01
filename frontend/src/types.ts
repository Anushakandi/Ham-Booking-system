export type UserRole = 'Admin' | 'Customer';
export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse extends User {
  token: string;
}

export interface Service {
  id: number;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
}

export interface Booking {
  id: number;
  userId: number;
  customerName: string;
  serviceId: number;
  serviceName: string;
  price: number;
  durationMinutes: number;
  bookingDate: string;
  startTime: string;
  status: BookingStatus;
  notes: string | null;
}

export interface ServicePayload {
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
}

export interface BookingPayload {
  serviceId: number;
  bookingDate: string;
  startTime: string;
  status?: BookingStatus;
  notes?: string;
}
