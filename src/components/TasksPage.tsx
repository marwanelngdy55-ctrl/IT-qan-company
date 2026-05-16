import { useState, useEffect } from 'react';
import { User, Task } from '../types';
import { getDb, addTask, updateTask, deleteTask } from '../services/db';
import { sendTaskNotification, getEmailConfig } from '../services/email';
import { Plus, X, Save, Trash2, Clock, CheckCircle2, AlertTriangle, Mail, Calendar } from 'lucide-react';

export const TasksPage = ({ user }: { user: User }) => {
  const [, setTick] = useState(0);
  useEffect(() => {
    const handler = () => setTick(t => t + 1);
    window.addEventListener('db-updated', handler);
    return () => window.removeEventListener('db-updated', handler);
  }, []);

  const db = getDb();
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');

  const tasks = user.role === 'admin' ? db.tasks : db.tasks.filter(t => t.assignedTo === user.id);
  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);

  const sorted = [...filtered].sort((a, b) => {
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (a.status !== 'completed' && b.status === 'completed') return -1;
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">المهام</h1>
          <p className="text-slate-400">
            {user.role === 'admin' ? 'إدارة المهام وتعيينها للطلاب' : 'مهامك المعينة'}
          </p>
        </div>
        {user.role === 'admin' && (
          <button
            onClick={() => setShowAdd(true)}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-500/30"
          >
            <Plus className="w-5 h-5" /> مهمة جديدة
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: 'all', label: 'الكل', count: tasks.length },
          { id: 'pending', label: 'قيد الانتظار', count: tasks.filter(t => t.status === 'pending').length },
          { id: 'in_progress', label: 'قيد التنفيذ', count: tasks.filter(t => t.status === 'in_progress').length },
          { id: 'completed', label: 'مكتملة', count: tasks.filter(t => t.status === 'completed').length },
        ].map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id as any)}
            className={`px-4 py-2 rounded-xl font-medium whitespace-nowrap transition ${
              filter === f.id
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                : 'bg-white/5 text-slate-400 border border-white/10 hover:text-white'
            }`}
          >
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {sorted.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
            <p className="text-slate-400">لا توجد مهام</p>
          </div>
        ) : (
          sorted.map(t => <TaskCard key={t.id} task={t} currentUser={user} />)
        )}
      </div>

      {showAdd && <TaskModal onClose={() => setShowAdd(false)} />}
    </div>
  );
};

const TaskCard = ({ task, currentUser }: { task: Task; currentUser: User }) => {
  const db = getDb();
  const assignee = db.users.find(u => u.id === task.assignedTo);
  const course = task.courseId ? db.courses.find(c => c.id === task.courseId) : null;
  const daysLeft = Math.ceil((new Date(task.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const isOverdue = daysLeft < 0 && task.status !== 'completed';
  const isUrgent = daysLeft <= 2 && daysLeft >= 0 && task.status !== 'completed';

  const cycle = () => {
    const next = task.status === 'pending' ? 'in_progress' : task.status === 'in_progress' ? 'completed' : 'pending';
    updateTask(task.id, {
      status: next,
      completedAt: next === 'completed' ? new Date().toISOString() : undefined,
    });
  };

  const statusStyles = {
    pending: 'bg-slate-700/50 text-slate-300 border-slate-600',
    in_progress: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    completed: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  };

  const statusLabel = {
    pending: 'قيد الانتظار',
    in_progress: 'قيد التنفيذ',
    completed: 'مكتملة',
  };

  return (
    <div
      className={`bg-white/5 border rounded-2xl p-5 transition ${
        isOverdue ? 'border-red-500/40' : isUrgent ? 'border-orange-500/40' : 'border-white/10'
      }`}
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            {course && (
              <span
                className="text-xs px-2 py-0.5 rounded-md font-medium"
                style={{ backgroundColor: course.color + '30', color: course.color }}
              >
                {course.name}
              </span>
            )}
            {isOverdue && (
              <span className="text-xs px-2 py-0.5 rounded-md font-medium bg-red-500/20 text-red-300 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> متأخر
              </span>
            )}
          </div>
          <h3 className={`font-bold text-lg mb-1 ${task.status === 'completed' ? 'line-through opacity-60' : ''}`}>
            {task.title}
          </h3>
          {task.description && <p className="text-sm text-slate-400">{task.description}</p>}
        </div>
        <button
          onClick={cycle}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold border whitespace-nowrap ${statusStyles[task.status]}`}
        >
          {statusLabel[task.status]}
        </button>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3 pt-3 border-t border-white/5">
        <div className="flex items-center gap-4 text-xs text-slate-400 flex-wrap">
          {assignee && (
            <div className="flex items-center gap-2">
              <img src={assignee.avatar || '/images/default-avatar.png'} className="w-5 h-5 rounded-full" />
              <span>{assignee.name}</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>{new Date(task.deadline).toLocaleDateString('ar-EG')}</span>
          </div>
          {task.status !== 'completed' && (
            <div
              className={`flex items-center gap-1 font-bold ${
                isOverdue ? 'text-red-400' : isUrgent ? 'text-orange-400' : 'text-slate-400'
              }`}
            >
              <Clock className="w-3 h-3" />
              {daysLeft < 0 ? `متأخر ${Math.abs(daysLeft)} يوم` : `${daysLeft} يوم متبقي`}
            </div>
          )}
          {task.status === 'completed' && task.completedAt && (
            <div className="flex items-center gap-1 text-emerald-400">
              <CheckCircle2 className="w-3 h-3" />
              <span>تم {new Date(task.completedAt).toLocaleDateString('ar-EG')}</span>
            </div>
          )}
        </div>
        {currentUser.role === 'admin' && (
          <button
            onClick={() => {
              if (confirm('حذف المهمة؟')) deleteTask(task.id);
            }}
            className="text-red-400 hover:text-red-300 p-1"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

const TaskModal = ({ onClose }: { onClose: () => void }) => {
  const db = getDb();
  const users = db.users.filter(u => u.role !== 'admin');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState(users[0]?.id || '');
  const [courseId, setCourseId] = useState('');
  const [deadline, setDeadline] = useState('');
  const [sendEmail, setSendEmail] = useState(true);
  const [sending, setSending] = useState(false);

  const handleSave = async () => {
    if (!title.trim() || !assignedTo || !deadline) {
      alert('العنوان والمستخدم وتاريخ النهاية مطلوبة');
      return;
    }
    const task = await addTask({
      title,
      description,
      assignedTo,
      courseId: courseId || undefined,
      deadline: new Date(deadline).toISOString(),
    });
    if (sendEmail) {
      const cfg = getEmailConfig();
      const target = users.find(u => u.id === assignedTo);
      if (cfg && target) {
        setSending(true);
        const ok = await sendTaskNotification(
          target.email,
          target.name,
          title,
          new Date(deadline).toLocaleDateString('ar-EG'),
          description
        );
        if (ok) {
          await updateTask(task.id, { notificationSent: true });
        } else {
          alert('فشل إرسال الإيميل (تأكد من إعدادات EmailJS)');
        }
        setSending(false);
      } else if (!cfg) {
        alert('لم يتم إعداد EmailJS بعد. اذهب إلى الإعدادات.');
      }
    }
    onClose();
  };

  return (
    <div dir="rtl" className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-slate-900 border-b border-white/10 p-5 flex items-center justify-between">
          <h2 className="font-bold text-lg">مهمة جديدة</h2>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">عنوان المهمة</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-slate-950/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">الوصف</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-slate-950/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">تعيين إلى</label>
            <select
              value={assignedTo}
              onChange={e => setAssignedTo(e.target.value)}
              className="w-full bg-slate-950/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500"
            >
              {users.map(u => (
                <option key={u.id} value={u.id} className="bg-slate-900">
                  {u.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">الكورس (اختياري)</label>
            <select
              value={courseId}
              onChange={e => setCourseId(e.target.value)}
              className="w-full bg-slate-950/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="" className="bg-slate-900">بدون كورس</option>
              {db.courses.map(c => (
                <option key={c.id} value={c.id} className="bg-slate-900">
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">تاريخ النهاية</label>
            <input
              type="datetime-local"
              value={deadline}
              onChange={e => setDeadline(e.target.value)}
              className="w-full bg-slate-950/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <label className="flex items-center gap-3 p-3 bg-slate-950/50 rounded-xl border border-white/10 cursor-pointer">
            <input
              type="checkbox"
              checked={sendEmail}
              onChange={e => setSendEmail(e.target.checked)}
              className="w-4 h-4 accent-indigo-500"
            />
            <Mail className="w-4 h-4 text-indigo-400" />
            <span className="text-sm">إرسال إشعار بالبريد للطالب</span>
          </label>
          <button
            onClick={handleSave}
            disabled={sending}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/30 disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            {sending ? 'جاري الحفظ...' : 'حفظ المهمة'}
          </button>
        </div>
      </div>
    </div>
  );
};
