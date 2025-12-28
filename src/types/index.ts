export interface Application {
  id: string;
  user_id: string;
  company: string;
  role: string;
  status: 'Applied' | 'Interview' | 'Offer' | 'Rejected';
  applied_date: string;
  notes?: string;
  resume_url?: string;
}

export interface User {
  id: string;
  email: string;
}

export interface DashboardStats {
  total: number;
  applied: number;
  interview: number;
  offer: number;
  rejected: number;
}