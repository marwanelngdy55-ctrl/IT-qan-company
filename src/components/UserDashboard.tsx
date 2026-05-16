import { useState, useEffect } from 'react';
import { User } from '../types';
import { getDb, toggleCourseProgress, getUserStats } from '../services/db';
import { CheckCircle2, Circle, Flame, Calendar, BookOpen, Clock, AlertCircle, ExternalLink } from 'lucide-react';

export const UserDashboard = ({ user }: { user: User }) => {
  const [, setTick] = useState(0);
  useEffect(() => {
    const handler = () => setTick(t => t + 1);
    window.addEventListener('db-updated', handler);
    return () => window.removeEventListener('db-updated', handler);
  }, []);

  const db = getDb();
  const today = new Date().toISOString().split('T')[0];
  const todayProgress = db.progress.find(p => p.userId === user.id && p.date === today);
  const myCourses = db.courses.filter(c => user.assignedCourses.includes(c.id));
  const myTasks = db.tasks.filter(t => t.assignedTo === user.id && t.status !== 'completed');
  const stats = getUserStats(user.id);

  const completedToday = todayProgress?.completedCourses.length || 0;
  const totalCourses = myCourses.length;
  const completionRate = totalCourses > 0 ? Math.round((completedToday / totalCourses) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">مرحباً، {user.name} 👋</h1>
          <p className="text-slate-400">
            {new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-orange-500/20 text-orange-300 px-4 py-2 rounded-xl border border-orange-500/30">
          <Flame className="w-5 h-5" />
          <span className="font-bold">سلسلة {stats?.streak || 0} يوم</span>
        </div>
      </div>

      {/* Progress card */}
      <div className="bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-transparent border border-indigo-500/30 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">إنجاز اليوم</h2>
          <span className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            {completionRate}%
          </span>
        </div>
        <div className="h-3 bg-slate-800 rounded-full overflow-hidden mb-3">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <p className="text-sm text-slate-300">
          أنجزت <span className="font-bold text-white">{completedToday}</span> من{' '}
          <span className="font-bold text-white">{totalCourses}</span> كورس اليوم
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="أيام المذاكرة" value={stats?.studiedDays || 0} color="emerald" icon={Calendar} />
        <StatCard label="أيام فائتة" value={stats?.missedDays || 0} color="red" icon={AlertCircle} />
        <StatCard label="أطول سلسلة" value={stats?.streak || 0} color="orange" icon={Flame} />
        <StatCard label="مهام نشطة" value={myTasks.length} color="indigo" icon={Clock} />
      </div>

      {/* My courses */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-indigo-400" />
          </div>
          <h2 className="font-bold text-lg">كورساتي اليوم</h2>
        </div>
        {myCourses.length === 0 ? (
          <p className="text-slate-500 text-center py-8">لم يتم تعيين أي كورسات لك بعد</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {myCourses.map(course => {
              const isDone = todayProgress?.completedCourses.includes(course.id);
              return (
                <button
                  key={course.id}
                  onClick={() => toggleCourseProgress(user.id, course.id, today)}
                  className={`p-4 rounded-xl border-2 text-right transition-all ${
                    isDone
                      ? 'bg-emerald-500/20 border-emerald-500/50 shadow-lg shadow-emerald-500/10'
                      : 'bg-white/5 border-white/10 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: course.color }}
                        />
                        {course.url && (
                          <a
                            href={course.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-indigo-400 hover:text-indigo-300 transition"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                      <h3 className="font-bold mb-1 truncate">{course.name}</h3>
                      <p className="text-xs text-slate-400 line-clamp-2">{course.description}</p>
                    </div>
                    {isDone ? (
                      <CheckCircle2 className="w-7 h-7 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-7 h-7 text-slate-500 shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Active tasks preview */}
      {myTasks.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h2 className="font-bold text-lg mb-4">مهام عاجلة</h2>
          <div className="space-y-2">
            {myTasks.slice(0, 3).map(task => {
              const daysLeft = Math.ceil(
                (new Date(task.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
              );
              return (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-3 bg-slate-900/50 rounded-xl border border-white/5"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{task.title}</p>
                    <p className="text-xs text-slate-400 truncate">{task.description}</p>
                  </div>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap ${
                      daysLeft < 0
                        ? 'bg-red-500/20 text-red-300'
                        : daysLeft <= 2
                        ? 'bg-orange-500/20 text-orange-300'
                        : 'bg-slate-700/50 text-slate-300'
                    }`}
                  >
                    {daysLeft < 0 ? `متأخر ${Math.abs(daysLeft)} يوم` : `${daysLeft} يوم متبقي`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ label, value, color, icon: Icon }: any) => {
  const colors: any = {
    emerald: 'from-emerald-500 to-teal-600 text-emerald-400 bg-emerald-500/20',
    red: 'from-red-500 to-orange-600 text-red-400 bg-red-500/20',
    orange: 'from-orange-500 to-red-600 text-orange-400 bg-orange-500/20',
    indigo: 'from-indigo-500 to-purple-600 text-indigo-400 bg-indigo-500/20',
  };
  const c = colors[color];
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${c.split(' ').slice(2).join(' ')}`}>
        <Icon className={`w-5 h-5 ${c.split(' ')[2]}`} />
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-slate-400">{label}</p>
    </div>
  );
};
