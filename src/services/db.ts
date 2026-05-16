import { AppData, User, Course, Task } from "../types";

const STORAGE_KEY = 'itqan_track_db';
const SESSION_KEY = 'itqan_track_session';

const initialData: AppData = {
  users: [
    {
      id: 'admin-1',
      username: 'admin',
      password: '01010988730@Mm',
      name: 'المدير',
      email: 'admin@itqan.com',
      role: 'admin',
      assignedCourses: [],
      status: 'approved',
      createdAt: new Date().toISOString(),
    },
  ],
  courses: [],
  tasks: [],
  progress: [],
  excuses: [],
};

export const getDb = (): AppData => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    return initialData;
  }
  return JSON.parse(data);
};

export const saveDb = (data: AppData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new Event('db-updated'));
};

export const getCurrentUser = (): User | null => {
  const userId = localStorage.getItem(SESSION_KEY);
  if (!userId) return null;
  const db = getDb();
  return db.users.find(u => u.id === userId) || null;
};

export const setCurrentUser = (user: User) => {
  localStorage.setItem(SESSION_KEY, user.id);
};

export const logout = () => {
  localStorage.removeItem(SESSION_KEY);
};

export const updateUser = (userId: string, updates: Partial<User>) => {
  const db = getDb();
  db.users = db.users.map(u => (u.id === userId ? { ...u, ...updates } : u));
  saveDb(db);
};

export const addUser = (user: Omit<User, 'id' | 'createdAt'>) => {
  const db = getDb();
  const newUser: User = {
    ...user,
    id: 'user-' + Date.now(),
    createdAt: new Date().toISOString(),
    status: user.status || 'pending',
  };
  db.users.push(newUser);
  saveDb(db);
  return newUser;
};

export const deleteUser = (userId: string) => {
  const db = getDb();
  db.users = db.users.filter(u => u.id !== userId);
  db.tasks = db.tasks.filter(t => t.assignedTo !== userId);
  db.progress = db.progress.filter(p => p.userId !== userId);
  saveDb(db);
};

export const addCourse = (course: Omit<Course, 'id'>) => {
  const db = getDb();
  const newCourse = { ...course, id: 'c-' + Date.now() };
  db.courses.push(newCourse);
  saveDb(db);
  return newCourse;
};

export const deleteCourse = (courseId: string) => {
  const db = getDb();
  db.courses = db.courses.filter(c => c.id !== courseId);
  db.users = db.users.map(u => ({
    ...u,
    assignedCourses: u.assignedCourses.filter(id => id !== courseId),
  }));
  saveDb(db);
};

export const addTask = (task: Omit<Task, 'id' | 'createdAt' | 'status'>) => {
  const db = getDb();
  const newTask: Task = {
    ...task,
    id: 't-' + Date.now(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  db.tasks.push(newTask);
  saveDb(db);
  return newTask;
};

export const updateTask = (taskId: string, updates: Partial<Task>) => {
  const db = getDb();
  db.tasks = db.tasks.map(t => (t.id === taskId ? { ...t, ...updates } : t));
  saveDb(db);
};

export const deleteTask = (taskId: string) => {
  const db = getDb();
  db.tasks = db.tasks.filter(t => t.id !== taskId);
  saveDb(db);
};

export const toggleCourseProgress = (userId: string, courseId: string, date: string) => {
  const db = getDb();
  let entry = db.progress.find(p => p.userId === userId && p.date === date);
  if (!entry) {
    entry = {
      id: 'p-' + Date.now(),
      userId,
      date,
      completedCourses: [courseId],
      timestamp: new Date().toISOString(),
    };
    db.progress.push(entry);
  } else {
    if (entry.completedCourses.includes(courseId)) {
      entry.completedCourses = entry.completedCourses.filter(id => id !== courseId);
    } else {
      entry.completedCourses.push(courseId);
    }
    entry.timestamp = new Date().toISOString();
  }
  db.progress = db.progress.filter(p => p.completedCourses.length > 0);
  saveDb(db);
};

export const getDateRange = (startDate: string): string[] => {
  const result: string[] = [];
  const start = new Date(startDate);
  const today = new Date();
  start.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const cur = new Date(start);
  while (cur <= today) {
    result.push(cur.toISOString().split('T')[0]);
    cur.setDate(cur.getDate() + 1);
  }
  return result;
};

export const getUserStats = (userId: string) => {
  const db = getDb();
  const user = db.users.find(u => u.id === userId);
  if (!user) return null;
  const dates = getDateRange(user.createdAt);
  const userProgress = db.progress.filter(p => p.userId === userId);
  const studiedDates = userProgress.map(p => p.date);
  const studiedSet = new Set(studiedDates);
  const missedDates = dates.filter(d => !studiedSet.has(d));
  
  const sorted = [...studiedDates].sort();
  let streak = 0;
  if (sorted.length > 0) {
    streak = 1;
    for (let i = 1; i < sorted.length; i++) {
      const prev = new Date(sorted[i - 1]);
      const cur = new Date(sorted[i]);
      if ((cur.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24) === 1) streak++;
      else streak = 1;
    }
  }

  return {
    totalDays: dates.length,
    studiedDays: studiedDates.length,
    missedDays: missedDates.length,
    studiedDates,
    missedDates,
    streak,
  };
};

// User Status Management
export const updateUserStatus = (userId: string, status: 'pending' | 'approved' | 'rejected', reason?: string) => {
  const db = getDb();
  db.users = db.users.map(u => {
    if (u.id === userId) {
      return { 
        ...u, 
        status,
        rejectionReason: status === 'rejected' ? reason : undefined
      };
    }
    return u;
  });
  saveDb(db);
};

// Excuse Management
export const addExcuse = (userId: string, userName: string, userAvatar: string | undefined, date: string, reason: string) => {
  const db = getDb();
  const newExcuse = {
    id: 'e-' + Date.now(),
    userId,
    userName,
    userAvatar,
    date,
    reason,
    status: 'pending' as const,
    createdAt: new Date().toISOString(),
  };
  db.excuses.push(newExcuse);
  saveDb(db);
  return newExcuse;
};

export const updateExcuseStatus = (excuseId: string, status: 'pending' | 'approved' | 'rejected') => {
  const db = getDb();
  db.excuses = db.excuses.map(e => {
    if (e.id === excuseId) {
      return { ...e, status };
    }
    return e;
  });
  saveDb(db);
};

export const getUserExcuses = (userId: string) => {
  const db = getDb();
  return db.excuses.filter(e => e.userId === userId);
};
