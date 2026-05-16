import { useState } from 'react';
import { UserPlus, Lock, User as UserIcon, Mail, Phone, Eye, EyeOff, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { addUser } from '../services/db';

export const Register = ({ onBack }: { onBack: () => void }) => {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim() || !formData.username.trim() || !formData.email.trim() || !formData.password.trim()) {
      setError('جميع الحقول المطلوبة ضرورية');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('كلمتا المرور غير متطابقتين');
      return;
    }

    if (formData.password.length < 6) {
      setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }

    // Check if username exists
    const db = JSON.parse(localStorage.getItem('itqan_track_db') || '[]');
    const exists = db.users?.find((u: any) => u.username.toLowerCase() === formData.username.toLowerCase());
    if (exists) {
      setError('اسم المستخدم موجود مسبقاً');
      return;
    }

    // Create user with pending status
    addUser({
      name: formData.name,
      username: formData.username,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      role: 'user',
      assignedCourses: [],
      status: 'pending',
    });

    setSuccess(true);
  };

  if (success) {
    return (
      <div dir="rtl" className="min-h-screen flex items-center justify-center bg-[#0a1128] p-4 font-['Cairo']">
        <div className="relative w-full max-w-md">
          <div className="text-center mb-8">
            <img 
              src="/logo.png" 
              alt="It Qan Logo"
              className="w-64 h-auto mx-auto object-contain"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
          </div>

          <div className="bg-[#11183a] border border-white/5 rounded-3xl shadow-2xl p-10 text-center">
            <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-emerald-400" />
            </div>
            
            <h1 className="text-2xl font-bold text-white mb-4">تم إرسال طلبك بنجاح!</h1>
            <p className="text-slate-400 mb-6">
              تم إنشاء حسابك وسيتم مراجعته من قبل الإدارة.<br/>
              ستتمكن من تسجيل الدخول بعد الموافقة على طلبك.
            </p>

            <button
              onClick={onBack}
              className="w-full bg-white text-[#0a1128] hover:bg-slate-100 font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition active:scale-[0.98]"
            >
              <ArrowLeft className="w-5 h-5" />
              العودة لتسجيل الدخول
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen flex items-center justify-center bg-[#0a1128] p-4 font-['Cairo']">
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <img 
            src="/logo.png" 
            alt="It Qan Logo"
            className="w-64 h-auto mx-auto object-contain"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        </div>

        <div className="bg-[#11183a] border border-white/5 rounded-3xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">إنشاء حساب جديد</h1>
            <p className="text-slate-400 text-sm">شركة إتقان للحلول التقنية والابتكار</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">الاسم الكامل *</label>
              <div className="relative">
                <UserIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => handleChange('name', e.target.value)}
                  className="w-full bg-[#0a1128] border border-white/10 rounded-xl py-3 pr-11 pl-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/20 transition"
                  placeholder="الاسم الثلاثي"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">اسم المستخدم *</label>
              <div className="relative">
                <UserIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={formData.username}
                  onChange={e => handleChange('username', e.target.value)}
                  className="w-full bg-[#0a1128] border border-white/10 rounded-xl py-3 pr-11 pl-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/20 transition"
                  placeholder="اسم المستخدم للدخول"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">البريد الإلكتروني *</label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={e => handleChange('email', e.target.value)}
                  className="w-full bg-[#0a1128] border border-white/10 rounded-xl py-3 pr-11 pl-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/20 transition"
                  placeholder="example@company.com"
                  required
                  dir="ltr"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">رقم الهاتف</label>
              <div className="relative">
                <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={e => handleChange('phone', e.target.value)}
                  className="w-full bg-[#0a1128] border border-white/10 rounded-xl py-3 pr-11 pl-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/20 transition"
                  placeholder="01xxxxxxxxx"
                  dir="ltr"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">كلمة المرور *</label>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={formData.password}
                  onChange={e => handleChange('password', e.target.value)}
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

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">تأكيد كلمة المرور *</label>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={e => handleChange('confirmPassword', e.target.value)}
                  className="w-full bg-[#0a1128] border border-white/10 rounded-xl py-3 pr-11 pl-12 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/20 transition"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                >
                  {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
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
              <UserPlus className="w-5 h-5" />
              إنشاء الحساب
            </button>

            <button
              type="button"
              onClick={onBack}
              className="w-full bg-[#0a1128] text-white hover:bg-[#0f1735] font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition active:scale-[0.98]"
            >
              <ArrowLeft className="w-5 h-5" />
              العودة لتسجيل الدخول
            </button>
          </form>

          <p className="text-center text-slate-500 text-xs mt-6">
            بالتسجيل، أنت توافق على شروط استخدام منصة إتقان
          </p>
        </div>
      </div>
    </div>
  );
};
