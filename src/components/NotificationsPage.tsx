import { useState, useEffect } from 'react';
import { getDb } from '../services/db';
import { sendTaskNotification, getEmailConfig } from '../services/email';
import { Bell, Send, Mail, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const NotificationsPage = () => {
  const [, setTick] = useState(0);
  const [sending, setSending] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const handler = () => setTick(t => t + 1);
    window.addEventListener('db-updated', handler);
    return () => window.removeEventListener('db-updated', handler);
  }, []);

  const db = getDb();
  const cfg = getEmailConfig();
  const today = new Date().toISOString().split('T')[0];
  const todayProgress = new Set(db.progress.filter(p => p.date === today).map(p => p.userId));
  const missed = db.users.filter(u => u.role !== 'admin' && !todayProgress.has(u.id));

  const upcomingTasks = db.tasks
    .filter(t => t.status !== 'completed')
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());

  const handleRemind = async (userId: string) => {
    const user = db.users.find(u => u.id === userId);
    if (!user) return;
    setSending(userId);
    const ok = await sendTaskNotification(
      user.email,
      user.name,
      'تذكير بالمذاكرة',
      new Date().toLocaleDateString('ar-EG'),
      'لم تسجل مذاكرتك اليوم. لا تنسَ متابعة كورساتك.'
    );
    setResults(r => ({ ...r, [userId]: ok }));
    setSending(null);
    setTimeout(() => setResults(r => ({ ...r, [userId]: false })), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-1">الإشعارات</h1>
        <p className="text-slate-400">إرسال تذكيرات ومراجعة المهام القادمة</p>
      </div>

      {!cfg && (
        <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-orange-300">لم يتم إعداد EmailJS</p>
            <p className="text-sm text-orange-200/80 mt-1">
              اذهب إلى الإعدادات &gt; إعدادات الإيميل لإضافة المفاتيح وتمكين الإرسال.
            </p>
          </div>
        </div>
      )}

      {/* Missed today */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
            <Bell className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h2 className="font-bold text-lg">لم يذاكروا اليوم</h2>
            <p className="text-xs text-slate-400">{missed.length} طالب يحتاج تذكير</p>
          </div>
        </div>
        {missed.length === 0 ? (
          <p className="text-emerald-400 text-center py-6">🎉 الجميع ذاكر اليوم!</p>
        ) : (
          <div className="space-y-2">
            {missed.map(u => (
              <div key={u.id} className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-xl border border-white/5">
                <img src={u.avatar || '/images/default-avatar.png'} className="w-10 h-10 rounded-full object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{u.name}</p>
                  <p className="text-xs text-slate-400 truncate">{u.email}</p>
                </div>
                {results[u.id] ? (
                  <span className="flex items-center gap-1 text-emerald-400 text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4" /> تم الإرسال
                  </span>
                ) : (
                  <button
                    onClick={() => handleRemind(u.id)}
                    disabled={sending === u.id || !cfg}
                    className="bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 disabled:opacity-40"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {sending === u.id ? 'جاري الإرسال...' : 'تذكير'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming tasks */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center">
            <Mail className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h2 className="font-bold text-lg">المهام القادمة</h2>
            <p className="text-xs text-slate-400">{upcomingTasks.length} مهمة نشطة</p>
          </div>
        </div>
        {upcomingTasks.length === 0 ? (
          <p className="text-slate-500 text-center py-6">لا توجد مهام قادمة</p>
        ) : (
          <div className="space-y-2">
            {upcomingTasks.map(t => {
              const u = db.users.find(x => x.id === t.assignedTo);
              const days = Math.ceil((new Date(t.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
              return (
                <div key={t.id} className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-xl border border-white/5">
                  {u && <img src={u.avatar || '/images/default-avatar.png'} className="w-10 h-10 rounded-full object-cover" />}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{t.title}</p>
                    <p className="text-xs text-slate-400 truncate">{u?.name}</p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-bold ${
                        days < 0 ? 'text-red-400' : days <= 2 ? 'text-orange-400' : 'text-slate-300'
                      }`}
                    >
                      {days < 0 ? `متأخر ${Math.abs(days)}ي` : `${days}ي متبقي`}
                    </p>
                    <p className="text-xs text-slate-500">{new Date(t.deadline).toLocaleDateString('ar-EG')}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
