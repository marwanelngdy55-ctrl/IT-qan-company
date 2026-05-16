export type UserStatus = 'pending' | 'approved' | 'rejected';

export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  email: string;
  phone?: string;
  bio?: string;
  avatar?: string; // base64 string
  role: 'admin' | 'user';
  assignedCourses: string[];
  status: UserStatus;
  rejectionReason?: string;
  createdAt: string;
}

export interface Excuse {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  date: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Course {
  id: string;
  name: string;
  description: string;
  color: string;
  url?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string; // userId
  courseId?: string;
  deadline: string; // ISO date
  status: 'pending' | 'in_progress' | 'completed';
  createdAt: string;
  completedAt?: string;
  notificationSent?: boolean;
}

export interface DailyProgress {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  completedCourses: string[];
  note?: string;
  timestamp: string;
}

export interface AppData {
  users: User[];
  courses: Course[];
  tasks: Task[];
  progress: DailyProgress[];
  excuses: Excuse[];
}
