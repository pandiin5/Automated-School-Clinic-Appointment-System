export type UserRole = 'student' | 'admin';

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export type ClearanceStatus = 'pending' | 'approved' | 'denied';

export type StaffRole = 'doctor' | 'nurse';

export interface Profile {
  id: string;
  full_name: string;
  student_id: string;
  email: string;
  role: UserRole;
  grade_section: string;
  avatar_url: string | null;
  created_at: string;
}

export interface ClinicStaff {
  id: string;
  full_name: string;
  role: StaffRole;
  specialization: string | null;
  is_active: boolean;
  created_at: string;
}

export interface StaffAttendance {
  id: string;
  staff_id: string;
  check_in_date: string;
  check_in_time: string;
  status: 'available' | 'off_duty';
  created_at: string;
  clinic_staff?: ClinicStaff;
}

export interface Appointment {
  id: string;
  student_id: string;
  appointment_date: string;
  time_slot: string;
  reason: string;
  symptoms: string | null;
  status: AppointmentStatus;
  admin_notes: string | null;
  assigned_staff_id: string | null;
  created_at: string;
  updated_at: string;
  profiles?: Profile;
  clinic_staff?: ClinicStaff;
}

export interface MedicalClearance {
  id: string;
  student_id: string;
  activity_type: string;
  request_reason: string;
  status: ClearanceStatus;
  issued_by: string | null;
  issued_at: string | null;
  valid_until: string | null;
  remarks: string | null;
  bulk_names: string | null;
  assigned_staff_id: string | null;
  created_at: string;
  profiles?: Profile;
  clinic_staff?: ClinicStaff;
}

export interface QuizResult {
  id: string;
  student_id: string;
  score: number;
  total_questions: number;
  completed_at: string;
  profiles?: Profile;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface QuizChallenge {
  id: string;
  challenger_id: string;
  opponent_id: string;
  challenger_score: number;
  opponent_score: number | null;
  questions: number[];
  status: 'waiting' | 'completed';
  winner_id: string | null;
  created_at: string;
  challenger?: Profile;
  opponent?: Profile;
}
