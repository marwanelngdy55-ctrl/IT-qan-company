import { User, Course, DailyProgress } from '../types';

const STORAGE_KEY = 'study_tracker_db';

const initialData = {
  users: [
    { id: '1', name: 'Admin', role: 'admin', assignedCourses: [] },
    { id: '2', name: 'Ahmed', role: 'user', assignedCourses: ['c1', 'c2'] },
  ] as User[],
  courses: [
    { id: 'c1', name: 'React Basics', description: 'Learn components and props' },
    { id: 'c2', name: 'Tailwind CSS', description: 'Styling for experts' },
  ] as Course[],
  progress: [] as DailyProgress[],
};

// Initialize DB if empty
if (!localStorage.getItem(STORAGE_KEY)) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
}

export const getDb = () => JSON.parse(localStorage.getItem(STORAGE_KEY)!);

export const saveDb = (data: any) => localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

export const getCurrentUser = (): User | null => {
  const user = localStorage.getItem('current_user');
  return user ? JSON.parse(user) : null;
};

export const setCurrentUser = (user: User) => {
  localStorage.setItem('current_user', JSON.stringify(user));
};
