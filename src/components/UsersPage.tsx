import { useState, useEffect } from 'react';
import { getDb, addUser, deleteUser, updateUser } from '../services/db';
import { User } from '../types';
import { UserPlus, Trash2, Edit3, X, Save, BookOpen } from 'lucide-react';

export const UsersPage = () => {
  const [, setTick] = useState(0);
  useEffect(() => {
    const handler = () => setTick(t => t + 1);
    window.addEventListener('db-updated', handler);
    return () => window.removeEventListener('db-updated', handler);
  }, []);

  const db = getDb();
  const users = db.users.filter(u => u.role !== 'admin');
  const [showAdd, setShowAdd] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">المستخدمين</h1>
          <p className="text-slate-400">إدارة الطلاب وتعيين الكورسات</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-500/30"
        >
          <UserPlus className="w-5 h-5" />
          إضافة طالب
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.length === 0 ? (
          <div className="col-span-full bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
            <p className="text-slate-400">لا يوجد طلاب بعد. أضف أول طالب!</p>
          </div>
        ) : (
          users.map(u => (
            <div key={u.id} className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:border-indigo-500/40 transition">
              <div className="flex items-start gap-3 mb-4">
                <img
                  src={u.avatar || '/images/default-avatar.png'}
                  className="w-14 h-14 rounded-full object-cover border-2 border-indigo-500/30"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold truncate">{u.name}</h3>
                  <p className="text-xs text-slate-400 truncate">@{u.username}</p>
                  <p className="text-xs text-slate-500 truncate">{u.email}</p>
                </div>
              </div>
              <div className="bg-slate-900/50 rounded-xl p-3 mb-3">
                <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                  <BookOpen className="w-3 h-3" /> الكورسات المعينة
                </p>
                <p className="font-bold text-indigo-400">{u.assignedCourses.length} كورس</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingUser(u)}
                  className="flex-1 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1 transition"
                >
                  <Edit3 className="w-4 h-4" /> تعديل
                </button>
                <button
                  onClick={() => {
                    if (confirm(`حذف ${u.name}؟`)) deleteUser(u.id);
                  }}
                  className="bg-red-500/20 hover:bg-red-500/30 text-red-300 px-3 py-2 rounded-lg transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showAdd && <UserModal onClose={() => setShowAdd(false)} />}
      {editingUser && <UserModal user={editingUser} onClose={() => setEditingUser(null)} />}
    </div>
  );
};

const UserModal = ({ user, onClose }: { user?: User; onClose: () => void }) => {
  const db = getDb();
  const isEdit = !!user;
  const [name, setName] = useState(user?.name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [password, setPassword] = useState(user?.password || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [assignedCourses, setAssignedCourses] = useState<string[]>(user?.assignedCourses || []);

  const toggleCourse = (id: string) => {
    setAssignedCourses(prev => (prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]));
  };

  const handleSave = () => {
    if (!name.trim() || !username.trim() || !password.trim() || !email.trim()) {
      alert('جميع الحقول الأساسية مطلوبة');
      return;
    }
    if (isEdit && user) {
      updateUser(user.id, { name, username, password, email, phone, assignedCourses });
    } else {
      const exists = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (exists) {
        alert('اسم المستخدم موجود مسبقاً');
        return;
      }
      addUser({ name, username, password, email, phone, assignedCourses, role: 'user', status: 'approved' });
    }
    onClose();
  };

  return (
    <div dir="rtl" className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-slate-900 border-b border-white/10 p-5 flex items-center justify-between">
          <h2 className="font-bold text-lg">{isEdit ? 'تعديل بيانات' : 'إضافة طالب جديد'}</h2>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <Field label="الاسم الكامل" value={name} onChange={setName} />
          <Field label="اسم المستخدم" value={username} onChange={setUsername} />
          <Field label="كلمة المرور" value={password} onChange={setPassword} />
          <Field label="البريد الإلكتروني" value={email} onChange={setEmail} type="email" />
          <Field label="رقم الهاتف" value={phone} onChange={setPhone} />
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">الكورسات المعينة</label>
            <div className="space-y-2 max-h-48 overflow-y-auto bg-slate-950/50 rounded-xl p-3 border border-white/10">
              {db.courses.map(c => (
                <label
                  key={c.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={assignedCourses.includes(c.id)}
                    onChange={() => toggleCourse(c.id)}
                    className="w-4 h-4 accent-indigo-500"
                  />
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="text-sm flex-1">{c.name}</span>
                </label>
              ))}
            </div>
          </div>
          <button
            onClick={handleSave}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/30"
          >
            <Save className="w-5 h-5" />
            حفظ
          </button>
        </div>
      </div>
    </div>
  );
};

const Field = ({ label, value, onChange, type = 'text' }: any) => (
  <div>
    <label className="block text-sm font-medium text-slate-300 mb-1.5">{label}</label>
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full bg-slate-950/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500 transition"
    />
  </div>
);
