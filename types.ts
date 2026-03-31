
export interface Patient {
  id: string;
  uid: string;
  name: string;
  idNumber: string;
  phone: string;
  email: string;
  lastVisit?: string;
  status: 'Active' | 'Inactive';
  address?: string;
  photoURL?: string;
}

export interface Appointment {
  id: string;
  date: string;
  dentistId: string;
  dentistName: string;
  patientId: string;
  patientName: string;
  serviceId: string;
  serviceName: string;
  startTime: string;
  endTime: string;
  price: number;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  notes?: string;
  reason?: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  active: boolean;
}

export interface Payment {
  id: string;
  patientId: string;
  appointmentId: string;
  amount: number;
  status: 'Pending' | 'Paid';
  createdAt: string;
  paidAt?: string;
  paymentMethod: 'Simulated';
}

export interface Document {
  id: string;
  patientId: string;
  appointmentId?: string;
  fileName: string;
  fileURL: string;
  uploadedAt: string;
  type: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}
