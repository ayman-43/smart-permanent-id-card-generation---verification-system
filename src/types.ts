export type Role = 'student' | 'faculty' | 'staff';
export type IDStatus = 'Pending' | 'Approved' | 'Rejected';
export type PrintStatus = 'Printed' | 'Not Printed';

export interface Student {
  id: string;
  usn: string;
  fullName: string;
  department: string;
  role: Role;
  email: string;
  phone: string;
  photoPath: string; // Base64 or static url
  studentSignaturePath: string; // Base64 or static url
  qrPath: string; // Base64 QR code image
  qrTargetUrl?: string; // Cache check for active verification URL to prevent redundant regenerations
  status: IDStatus;
  createdAt: string;
  bloodGroup?: string;
  guardianName?: string;
  relationType?: string; // "S/O", "D/O", "W/O", or custom
  address?: string;
}

export interface GeneratedCard {
  id: string;
  studentId: string;
  pdfPath: string | null;
  printStatus: PrintStatus;
  generatedAt: string;
}

export interface Admin {
  id: string;
  username: string;
}

export interface DashboardStats {
  totalIDs: number;
  pending: number;
  approved: number;
  printedToday: number;
  recentActivity: {
    id: string;
    description: string;
    timestamp: string;
    type: 'success' | 'info' | 'warning' | 'danger';
  }[];
}

export interface VerificationResult {
  isValid: boolean;
  student: Student | null;
  message: string;
}
