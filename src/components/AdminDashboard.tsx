import { useState, useEffect } from 'react';
import { getDb, getUserStats } from '../services/db';
import { CheckCircle2, XCircle, TrendingUp, Users, BookOpen, CheckSquare, Flame, Calendar } from 'lucide-react';
import { User, DailyProgress, Course } from '../types';

export const AdminDashboard = () => {
  const [, setTick] = useState(0);
  useEffect(() => {
    const handler = () => setTick(t => t + 1);
    window.addEventListener('db-updated', handler);
    return () => window.removeEventListener('db-updated', handler);
  }, []);

  const db = getDb();
  const today = new Date().toISOString().split('T')[0];
  const users = db.users.filter(u => u.role === 'user');
  const todayProgress = db.progress.filter(p => p.date === today);

  const studiedTodayIds = new Set(todayProgress.map(p => p.userId));
  const studiedUsers = users.filter(u => studiedTodayIds.has(u.id));
  const missedUsers = users.filter(u => !studiedTodayIds.has(u.id));

  const stats = {
    totalUsers: users.length,
    totalCourses: db.courses.length,
    totalTasks: db.tasks.length,
    pendingTasks: db.tasks.filter(t => t.status !== 'completed').length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-1 text-white">لوحة التحكم</h1>
        <p className="text-slate-400">
          {new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="الطلاب" value={stats.totalUsers} color="from-blue-500 to-cyan-500" />
        <StatCard icon={BookOpen} label="الكورسات" value={stats.totalCourses} color="from-purple-500 to-pink-500" />
        <StatCard icon={CheckSquare} label="المهام" value={stats.totalTasks} color="from-emerald-500 to-teal-500" />
        <StatCard icon={Flame} label="مهام نشطة" value={stats.pendingTasks} color="from-orange-500 to-red-500" />
      </div>

      {/* Today's overview */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Studied today */}
        <div className="bg-[#11183a] border border-white/5 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-white">ذاكر اليوم</h2>
                <p className="text-xs text-slate-400">{studiedUsers.length} من {users.length}</p>
              </div>
            </div>
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-sm font-bold">
              {users.length > 0 ? Math.round((studiedUsers.length / users.length) * 100) : 0}%
            </span>
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {studiedUsers.length === 0 ? (
              <p className="text-slate-500 text-center py-8">لا يوجد طلاب ذاكروا اليوم بعد</p>
            ) : (
              studiedUsers.map(u => {
                const prog = todayProgress.find(p => p.userId === u.id);
                return <UserRow key={u.id} user={u} progress={prog} courses={db.courses} type="studied" />;
              })
            )}
          </div>
        </div>

        {/* Missed today */}
        <div className="bg-[#11183a] border border-white/5 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-white">لم يذاكروا</h2>
                <p className="text-xs text-slate-400">{missedUsers.length} طالب</p>
              </div>
            </div>
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {missedUsers.length === 0 ? (
              <p className="text-emerald-400 text-center py-8">🎉 الكل ذاكر اليوم!</p>
            ) : (
              missedUsers.map(u => <UserRow key={u.id} user={u} type="missed" courses={db.courses} />)
            )}
          </div>
        </div>
      </div>

      {/* All users stats */}
      <div className="bg-[#11183a] border border-white/5 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-blue-400" />
          </div>
          <h2 className="font-bold text-lg text-white">إحصائيات شاملة</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map(u => {
            const stats = getUserStats(u.id);
            if (!stats) return null;
            const rate = stats.totalDays > 0 ? Math.round((stats.studiedDays / stats.totalDays) * 100) : 0;
            return (
              <div key={u.id} className="bg-[#0a1128] border border-white/5 rounded-xl p-4 hover:border-white/10 transition">
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={u.avatar || '/images/default-avatar.png'}
                    className="w-10 h-10 rounded-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).src = '/images/default-avatar.png'; }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate text-white">{u.name}</p>
                    <p className="text-xs text-slate-500 truncate">{u.email}</p>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-slate-400">
                    <span>أيام المذاكرة</span>
                    <span className="text-emerald-400 font-bold">{stats.studiedDays}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>أيام فائتة</span>
                    <span className="text-red-400 font-bold">{stats.missedDays}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>أطول سلسلة</span>
                    <span className="text-orange-400 font-bold flex items-center gap-1">
                      <Flame className="w-3 h-3" /> {stats.streak}
                    </span>
                  </div>
                  <div className="pt-2">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">معدل الالتزام</span>
                      <span className="font-bold text-white">{rate}%</span>
                    </div>
                    <div className="h-2 bg-[#0a1128] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all"
                        style={{ width: `${rate}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color }: any) => (
  <div className="bg-[#11183a] border border-white/5 rounded-2xl p-4 hover:border-white/10 transition">
    <div className={`w-10 h-10 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mb-3 shadow-lg`}>
      <Icon className="w-5 h-5 text-white" />
    </div>
    <p className="text-2xl font-bold text-white">{value}</p>
    <p className="text-sm text-slate-400">{label}</p>
  </div>
);

const UserRow = ({
  user,
  progress,
  type,
  courses,
}: {
  user: User;
  progress?: DailyProgress;
  type: 'studied' | 'missed';
  courses: Course[];
}) => {
  const [expanded, setExpanded] = useState(false);
  const stats = getUserStats(user.id);

  return (
    <div className="bg-[#0a1128] rounded-xl border border-white/5 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-3 flex items-center gap-3 hover:bg-white/5 transition"
      >
        <img src={user.avatar || '/images/default-avatar.png'} className="w-10 h-10 rounded-full object-cover" 
          onError={(e) => { (e.target as HTMLImageElement).src = '/images/default-avatar.png'; }} />
        <div className="flex-1 text-right min-w-0">
          <p className="font-semibold truncate text-white">{user.name}</p>
          <p className="text-xs text-slate-400 truncate">
            {type === 'studied' && progress
              ? `أنجز ${progress.completedCourses.length} كورس`
              : `${stats?.studiedDays || 0} يوم مذاكرة`}
          </p>
        </div>
        {type === 'studied' ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
        ) : (
          <Calendar className="w-5 h-5 text-slate-500 shrink-0" />
        )}
      </button>
      {expanded && (
        <div className="px-3 pb-3 pt-1 border-t border-white/5 space-y-1">
          {type === 'studied' && progress ? (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {progress.completedCourses.map(cid => {
                const c = courses.find(x => x.id === cid);
                return c ? (
                  <span
                    key={cid}
                    className="text-xs px-2 py-1 rounded-md font-medium"
                    style={{ backgroundColor: c.color + '30', color: c.color }}
                  >
                    {c.name}
                  </span>
                ) : null;
              })}
            </div>
          ) : (
            <div className="text-xs text-slate-400 mt-2">
              <p>📧 {user.email}</p>
              {user.phone && <p> {user.phone}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
