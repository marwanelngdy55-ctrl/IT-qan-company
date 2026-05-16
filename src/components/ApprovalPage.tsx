import { useState, useEffect } from 'react';
import { getDb, updateUserStatus, updateExcuseStatus } from '../services/db';
import { UserCheck, XCircle, CheckCircle2, FileText, UserX } from 'lucide-react';

export const ApprovalPage = () => {
  const [, setTick] = useState(0);
  const [activeTab, setActiveTab] = useState<'users' | 'excuses'>('users');

  useEffect(() => {
    const handler = () => setTick(t => t + 1);
    window.addEventListener('db-updated', handler);
    return () => window.removeEventListener('db-updated', handler);
  }, []);

  const db = getDb();
  const pendingUsers = db.users.filter(u => u.status === 'pending');
  const pendingExcuses = db.excuses.filter(e => e.status === 'pending');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-1 text-white">الموافقات</h1>
        <p className="text-slate-400">مراجعة طلبات المستخدمين والأعذار</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold transition ${
            activeTab === 'users'
              ? 'bg-white text-[#0a1128]'
              : 'bg-[#11183a] text-slate-400 hover:text-white'
          }`}
        >
          <UserCheck className="w-5 h-5" />
          طلبات المستخدمين ({pendingUsers.length})
        </button>
        <button
          onClick={() => setActiveTab('excuses')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold transition ${
            activeTab === 'excuses'
              ? 'bg-white text-[#0a1128]'
              : 'bg-[#11183a] text-slate-400 hover:text-white'
          }`}
        >
          <FileText className="w-5 h-5" />
          الأعذار ({pendingExcuses.length})
        </button>
      </div>

      {activeTab === 'users' && <UsersApproval users={pendingUsers} />}
      {activeTab === 'excuses' && <ExcusesApproval excuses={pendingExcuses} />}
    </div>
  );
};

const UsersApproval = ({ users }: { users: any[] }) => {
  const [showReject, setShowReject] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const handleApprove = (userId: string) => {
    updateUserStatus(userId, 'approved');
  };

  const handleReject = (userId: string) => {
    if (!reason.trim()) {
      alert('يرجى كتابة سبب الرفض');
      return;
    }
    updateUserStatus(userId, 'rejected', reason);
    setReason('');
    setShowReject(null);
  };

  if (users.length === 0) {
    return (
      <div className="bg-[#11183a] border border-white/5 rounded-2xl p-12 text-center">
        <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-white mb-2">لا توجد طلبات معلقة</h3>
        <p className="text-slate-400">جميع الطلبات تمت مراجعتها</p>
      </div>
    );
  }

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {users.map(user => (
        <div key={user.id} className="bg-[#11183a] border border-white/5 rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-4">
            <img
              src={user.avatar || '/images/default-avatar.png'}
              className="w-14 h-14 rounded-full object-cover border-2 border-white/10"
              onError={(e: any) => { e.target.src = '/images/default-avatar.png'; }}
            />
            <div>
              <h3 className="font-bold text-white">{user.name}</h3>
              <p className="text-sm text-slate-400">@{user.username}</p>
            </div>
          </div>

          <div className="space-y-2 text-sm mb-4">
            <div className="flex justify-between">
              <span className="text-slate-400">الإيميل:</span>
              <span className="text-white text-left" dir="ltr">{user.email}</span>
            </div>
            {user.phone && (
              <div className="flex justify-between">
                <span className="text-slate-400">الهاتف:</span>
                <span className="text-white text-left" dir="ltr">{user.phone}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-400">تاريخ الطلب:</span>
              <span className="text-white">{new Date(user.createdAt).toLocaleDateString('ar-EG')}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => handleApprove(user.id)}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition"
            >
              <CheckCircle2 className="w-5 h-5" />
              قبول
            </button>
            {showReject === user.id ? (
              <button
                onClick={() => handleReject(user.id)}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition"
              >
                <XCircle className="w-5 h-5" />
                تأكيد الرفض
              </button>
            ) : (
              <button
                onClick={() => setShowReject(user.id)}
                className="flex-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition"
              >
                <UserX className="w-5 h-5" />
                رفض
              </button>
            )}
          </div>

          {showReject === user.id && (
            <div className="mt-3">
              <label className="block text-xs text-slate-400 mb-1">سبب الرفض:</label>
              <textarea
                value={reason}
                onChange={e => setReason(e.target.value)}
                rows={2}
                className="w-full bg-[#0a1128] border border-white/10 rounded-lg p-2 text-white text-sm focus:outline-none focus:border-red-500/50 resize-none"
                placeholder="اكتب سبب رفض الطلب..."
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

const ExcusesApproval = ({ excuses }: { excuses: any[] }) => {
  const handleApprove = (excuseId: string) => {
    updateExcuseStatus(excuseId, 'approved');
  };

  const handleReject = (excuseId: string) => {
    updateExcuseStatus(excuseId, 'rejected');
  };

  if (excuses.length === 0) {
    return (
      <div className="bg-[#11183a] border border-white/5 rounded-2xl p-12 text-center">
        <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-white mb-2">لا توجد أعذار معلقة</h3>
        <p className="text-slate-400">جميع الأعذار تمت مراجعتها</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {excuses.map(excuse => (
        <div key={excuse.id} className="bg-[#11183a] border border-white/5 rounded-2xl p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <img
                src={excuse.userAvatar || '/images/default-avatar.png'}
                className="w-12 h-12 rounded-full object-cover border-2 border-white/10"
                onError={(e: any) => { e.target.src = '/images/default-avatar.png'; }}
              />
              <div>
                <h3 className="font-bold text-white">{excuse.userName}</h3>
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <Calendar className="w-3 h-3" />
                  <span>تاريخ العذر: {new Date(excuse.date).toLocaleDateString('ar-EG')}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#0a1128] rounded-xl p-4 mb-4 border border-white/5">
            <p className="text-slate-300 leading-relaxed">{excuse.reason}</p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => handleApprove(excuse.id)}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition"
            >
              <CheckCircle2 className="w-5 h-5" />
              قبول العذر
            </button>
            <button
              onClick={() => handleReject(excuse.id)}
              className="flex-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition"
            >
              <XCircle className="w-5 h-5" />
              رفض العذر
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

// Calendar icon component
const Calendar = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);
