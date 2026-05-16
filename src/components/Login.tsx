import { useState } from 'react';
import { LogIn, Lock, User as UserIcon, Eye, EyeOff, Mail, ArrowLeft, CheckCircle2, UserPlus } from 'lucide-react';
import { getDb, setCurrentUser, updateUser } from '../services/db';
import { generateResetToken, sendPasswordResetEmail } from '../services/email';

type LoginMode = 'login' | 'forgot' | 'reset' | 'register';

export const Login = ({ onLogin, onRegister }: { onLogin: () => void; onRegister: () => void }) => {
  const [mode, setMode] = useState<LoginMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [resetToken, setResetToken] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const db = getDb();
    const user = db.users.find(
      u => u.username.toLowerCase() === username.toLowerCase().trim() && u.password === password
    );
    if (user) {
      setCurrentUser(user);
      onLogin();
    } else {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة');
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    const db = getDb();
    const user = db.users.find(u => u.username.toLowerCase() === username.toLowerCase().trim());
    
    if (!user) {
      setError('لا يوجد حساب بهذا الاسم');
      return;
    }
    
    if (!user.email) {
      setError('هذا الحساب لا يحتوي على بريد إلكتروني. تواصل مع المدير.');
      return;
    }

    // Generate new password
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
    let newPass = '';
    for (let i = 0; i < 10; i++) {
      newPass += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    const token = generateResetToken(user.username, newPass);
    
    // Send email
    const emailSent = await sendPasswordResetEmail(user.email, user.name, token, newPass);
    
    if (emailSent) {
      setSuccess(`تم إرسال كلمة المرور الجديدة إلى ${user.email}`);
      setMode('reset');
    } else {
      setError('فشل إرسال الإيميل. تأكد من إعدادات EmailJS في الإعدادات.');
    }
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const tokenData = validateToken(resetToken);
    if (!tokenData) {
      setError('رمز إعادة التعيين غير صحيح أو منتهي الصلاحية');
      return;
    }
    
    if (tokenData.username.toLowerCase() !== username.toLowerCase().trim()) {
      setError('رمز إعادة التعيين لا يطابق اسم المستخدم');
      return;
    }
    
    // Update password
    const db = getDb();
    const user = db.users.find(u => u.username.toLowerCase() === username.toLowerCase().trim());
    if (user) {
      updateUser(user.id, { password: tokenData.newPassword });
      setSuccess('تم تغيير كلمة المرور بنجاح! يمكنك تسجيل الدخول الآن');
      setMode('login');
      setResetToken('');
    }
  };

  const validateToken = (token: string) => {
    try {
      const tokensKey = 'password_reset_tokens';
      const tokens = JSON.parse(localStorage.getItem(tokensKey) || '[]');
      const now = Date.now();
      const valid = tokens.filter((t: any) => t.expires > now);
      localStorage.setItem(tokensKey, JSON.stringify(valid));
      return valid.find((t: any) => t.token === token);
    } catch {
      return null;
    }
  };

  return (
    <div dir="rtl" className="min-h-screen flex items-center justify-center bg-[#0a1128] p-4 font-['Cairo']">
      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <img 
            src="/logo.png" 
            alt="It Qan Logo"
            className="w-64 h-auto mx-auto object-contain"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>

        <div className="bg-[#11183a] border border-white/5 rounded-3xl shadow-2xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            {mode === 'login' && (
              <>
                <h1 className="text-2xl font-bold text-white mb-2">تسجيل الدخول</h1>
                <p className="text-slate-400 text-sm">شركة إتقان للحلول التقنية والابتكار</p>
              </>
            )}
            {mode === 'forgot' && (
              <>
                <h1 className="text-2xl font-bold text-white mb-2">نسيت كلمة المرور</h1>
                <p className="text-slate-400 text-sm">أدخل اسم المستخدم وسنرسل لك كلمة مرور جديدة</p>
              </>
            )}
            {mode === 'reset' && (
              <>
                <h1 className="text-2xl font-bold text-white mb-2">إعادة تعيين كلمة المرور</h1>
                <p className="text-slate-400 text-sm">أدخل الرمز المرسل إلى إيميلك</p>
              </>
            )}
          </div>

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">اسم المستخدم</label>
                <div className="relative">
                  <UserIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    className="w-full bg-[#0a1128] border border-white/10 rounded-xl py-3 pr-11 pl-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/20 transition"
                    placeholder="أدخل اسم المستخدم"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">كلمة المرور</label>
                <div className="relative">
                  <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full bg-[#0a1128] border border-white/10 rounded-xl py-3 pr-11 pl-12 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/20 transition"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                  >
                    {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-500/20 border border-red-500/40 text-red-200 text-sm rounded-xl p-3 text-center">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-white text-[#0a1128] hover:bg-slate-100 font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition active:scale-[0.98]"
              >
                <LogIn className="w-5 h-5" />
                دخول المنصة
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => { setMode('forgot'); setError(''); }}
                  className="text-slate-400 hover:text-white text-sm flex items-center justify-center gap-2 mx-auto transition"
                >
                  <Mail className="w-4 h-4" />
                  نسيت كلمة المرور؟
                </button>
              </div>

              <div className="pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={onRegister}
                  className="w-full bg-[#0a1128] text-white hover:bg-[#0f1735] font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition active:scale-[0.98]"
                >
                  <UserPlus className="w-5 h-5" />
                  إنشاء حساب جديد
                </button>
              </div>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">اسم المستخدم</label>
                <div className="relative">
                  <UserIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    className="w-full bg-[#0a1128] border border-white/10 rounded-xl py-3 pr-11 pl-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/20 transition"
                    placeholder="أدخل اسم المستخدم"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="bg-red-500/20 border border-red-500/40 text-red-200 text-sm rounded-xl p-3 text-center">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-sm rounded-xl p-3 text-center">
                  {success}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-white text-[#0a1128] hover:bg-slate-100 font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition active:scale-[0.98]"
              >
                <Mail className="w-5 h-5" />
                إرسال كلمة المرور الجديدة
              </button>

              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
                className="w-full bg-[#0a1128] text-white hover:bg-[#0f1735] font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition active:scale-[0.98]"
              >
                <ArrowLeft className="w-5 h-5" />
                رجوع لتسجيل الدخول
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">اسم المستخدم</label>
                <div className="relative">
                  <UserIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    className="w-full bg-[#0a1128] border border-white/10 rounded-xl py-3 pr-11 pl-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/20 transition"
                    placeholder="أدخل اسم المستخدم"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">رمز إعادة التعيين</label>
                <div className="relative">
                  <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={resetToken}
                    onChange={e => setResetToken(e.target.value)}
                    className="w-full bg-[#0a1128] border border-white/10 rounded-xl py-3 pr-11 pl-11 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/20 transition font-mono text-left"
                    placeholder="أدخل الرمز"
                    dir="ltr"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="bg-red-500/20 border border-red-500/40 text-red-200 text-sm rounded-xl p-3 text-center">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-white text-[#0a1128] hover:bg-slate-100 font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition active:scale-[0.98]"
              >
                <CheckCircle2 className="w-5 h-5" />
                تأكيد وإعادة التعيين
              </button>

              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
                className="w-full bg-[#0a1128] text-white hover:bg-[#0f1735] font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition active:scale-[0.98]"
              >
                <ArrowLeft className="w-5 h-5" />
                رجوع لتسجيل الدخول
              </button>
            </form>
          )}
        </div>
        
        <p className="text-center text-slate-500 text-xs mt-6">
          It Qan - Technical Solutions & Innovation © 2026
        </p>
      </div>
    </div>
  );
};
