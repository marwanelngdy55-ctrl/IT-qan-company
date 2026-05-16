import { useState, useEffect } from 'react';
import { User } from '../types';
import { addExcuse, getUserExcuses } from '../services/db';
import { FileText, Plus, X, Save, Calendar, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

export const ExcusesPage = ({ user }: { user: User }) => {
  const [, setTick] = useState(0);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    const handler = () => setTick(t => t + 1);
    window.addEventListener('db-updated', handler);
    return () => window.removeEventListener('db-updated', handler);
  }, []);

  const myExcuses = getUserExcuses(user.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1 text-white">الأعذار</h1>
          <p className="text-slate-400">تقديم ومتابعة الأعذار والظروف الطارئة</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="bg-white text-[#0a1128] hover:bg-slate-100 font-bold px-5 py-3 rounded-xl flex items-center gap-2 transition"
        >
          <Plus className="w-5 h-5" />
          تقديم عذر
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {myExcuses.length === 0 ? (
          <div className="col-span-full bg-[#11183a] border border-white/5 rounded-2xl p-12 text-center">
            <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">لم تقدم أي أعذار بعد</p>
            <p className="text-slate-500 text-sm mt-2">يمكنك تقديم عذر للأيام التي لم تتمكن فيها من المذاكرة</p>
          </div>
        ) : (
          myExcuses.map(excuse => (
            <ExcuseCard key={excuse.id} excuse={excuse} />
          ))
        )}
      </div>

      {showAdd && <AddExcuseModal user={user} onClose={() => setShowAdd(false)} />}
    </div>
  );
};

const ExcuseCard = ({ excuse }: { excuse: any }) => {
  const statusStyles: any = {
    pending: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
    approved: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    rejected: 'bg-red-500/20 text-red-300 border-red-500/30',
  };

  const statusLabel: any = {
    pending: 'قيد المراجعة',
    approved: 'مقبول',
    rejected: 'مرفوض',
  };

  const statusIcon: any = {
    pending: <Clock className="w-4 h-4" />,
    approved: <CheckCircle2 className="w-4 h-4" />,
    rejected: <AlertCircle className="w-4 h-4" />,
  };

  return (
    <div className="bg-[#11183a] border border-white/5 rounded-2xl p-5 hover:border-white/10 transition">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-slate-400" />
          <span className="text-white font-bold">{new Date(excuse.date).toLocaleDateString('ar-EG')}</span>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${statusStyles[excuse.status]}`}>
          {statusIcon[excuse.status]}
          {statusLabel[excuse.status]}
        </span>
      </div>
      
      <p className="text-slate-300 text-sm leading-relaxed mb-4 line-clamp-3">
        {excuse.reason}
      </p>

      <div className="text-xs text-slate-500">
        تم التقديم: {new Date(excuse.createdAt).toLocaleDateString('ar-EG')}
      </div>
    </div>
  );
};

const AddExcuseModal = ({ user, onClose }: { user: User; onClose: () => void }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!date || !reason.trim()) {
      setError('جميع الحقول مطلوبة');
      return;
    }

    if (reason.trim().length < 10) {
      setError('يرجى كتابة سبب مفصل (10 أحرف على الأقل)');
      return;
    }

    addExcuse(user.id, user.name, user.avatar, date, reason);
    onClose();
  };

  return (
    <div dir="rtl" className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#11183a] border border-white/5 rounded-2xl w-full max-w-md">
        <div className="p-5 border-b border-white/5 flex items-center justify-between">
          <h2 className="font-bold text-lg text-white">تقديم عذر جديد</h2>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">تاريخ العذر</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full bg-[#0a1128] border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-white/20 transition"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">سبب العذر</label>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              rows={4}
              className="w-full bg-[#0a1128] border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-white/20 transition resize-none"
              placeholder="اشرح سبب العذر بالتفصيل..."
              required
            />
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500/40 text-red-200 text-sm rounded-xl p-3 text-center">
              {error}
            </div>
          )}

          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-xs text-blue-300">
            <p className="font-bold mb-1">ملاحظة هامة:</p>
            <p>سيتم مراجعة العذر من قبل الإدارة. الأعذار المقبولة لن تؤثر على سجل متابعتك.</p>
          </div>

          <button
            type="submit"
            className="w-full bg-white text-[#0a1128] hover:bg-slate-100 font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition active:scale-[0.98]"
          >
            <Save className="w-5 h-5" />
            تقديم العذر
          </button>
        </form>
      </div>
    </div>
  );
};
