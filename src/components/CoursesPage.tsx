import { useState, useEffect } from 'react';
import { User } from '../types';
import { getDb, addCourse, deleteCourse } from '../services/db';
import { Plus, X, Save, Trash2, BookOpen, ExternalLink } from 'lucide-react';

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#84cc16'];

export const CoursesPage = ({ user }: { user: User }) => {
  const [, setTick] = useState(0);
  useEffect(() => {
    const handler = () => setTick(t => t + 1);
    window.addEventListener('db-updated', handler);
    return () => window.removeEventListener('db-updated', handler);
  }, []);

  const db = getDb();
  const [showAdd, setShowAdd] = useState(false);
  const courses = user.role === 'admin' ? db.courses : db.courses.filter(c => user.assignedCourses.includes(c.id));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">الكورسات</h1>
          <p className="text-slate-400">
            {user.role === 'admin' ? 'إدارة جميع الكورسات' : 'الكورسات المعينة لك'}
          </p>
        </div>
        {user.role === 'admin' && (
          <button
            onClick={() => setShowAdd(true)}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-500/30"
          >
            <Plus className="w-5 h-5" /> كورس جديد
          </button>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.length === 0 ? (
          <div className="col-span-full bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
            <p className="text-slate-400">لا توجد كورسات</p>
          </div>
        ) : (
          courses.map(c => {
            const assignedCount = db.users.filter(u => u.assignedCourses.includes(c.id)).length;
            return (
              <div
                key={c.id}
                className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:border-white/30 transition relative overflow-hidden"
              >
                <div
                  className="absolute top-0 right-0 left-0 h-1"
                  style={{ background: `linear-gradient(to left, ${c.color}, ${c.color}80)` }}
                />
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
                  style={{ backgroundColor: c.color + '30' }}
                >
                  <BookOpen className="w-6 h-6" style={{ color: c.color }} />
                </div>
                <h3 className="font-bold text-lg mb-1">{c.name}</h3>
                <p className="text-sm text-slate-400 mb-2 line-clamp-2 min-h-[2.5rem]">{c.description}</p>
                
                {c.url && (
                  <a 
                    href={c.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs font-bold text-indigo-400 hover:text-indigo-300 mb-4 transition w-fit"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    رابط الكورس
                  </a>
                )}

                {user.role === 'admin' && (
                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <span className="text-xs text-slate-400">{assignedCount} طالب معين</span>
                    <button
                      onClick={() => {
                        if (confirm(`حذف ${c.name}؟`)) deleteCourse(c.id);
                      }}
                      className="text-red-400 hover:text-red-300 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {showAdd && <CourseModal onClose={() => setShowAdd(false)} />}
    </div>
  );
};

const CourseModal = ({ onClose }: { onClose: () => void }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(COLORS[0]);

  const [url, setUrl] = useState('');

  const handleSave = () => {
    if (!name.trim()) {
      alert('اسم الكورس مطلوب');
      return;
    }
    addCourse({ name, description, color, url });
    onClose();
  };

  return (
    <div dir="rtl" className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-md">
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <h2 className="font-bold text-lg">كورس جديد</h2>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">اسم الكورس</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-slate-950/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">الوصف</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={2}
              className="w-full bg-slate-950/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">رابط الكورس</label>
            <input
              type="url"
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://..."
              dir="ltr"
              className="w-full bg-slate-950/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">اللون</label>
            <div className="flex flex-wrap gap-2">
              {COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-9 h-9 rounded-lg transition ${color === c ? 'ring-2 ring-white scale-110' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <button
            onClick={handleSave}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/30"
          >
            <Save className="w-5 h-5" /> حفظ
          </button>
        </div>
      </div>
    </div>
  );
};
