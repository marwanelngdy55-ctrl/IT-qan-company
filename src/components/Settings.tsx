import { useState, useRef } from 'react';
import { User } from '../types';
import { updateUser } from '../services/db';
import { getEmailConfig, setEmailConfig } from '../services/email';
import { Camera, Save, User as UserIcon, Mail, Phone, FileText, Lock, Bell, CheckCircle2, Eye, EyeOff } from 'lucide-react';

export const Settings = ({ user, onUpdate }: { user: User; onUpdate: () => void }) => {
  const [tab, setTab] = useState<'profile' | 'security' | 'email'>('profile');
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone || '');
  const [bio, setBio] = useState(user.bio || '');
  const [avatar, setAvatar] = useState(user.avatar || '');
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [emailCfg, setEmailCfgState] = useState(
    getEmailConfig() || { serviceId: '', templateId: '', publicKey: '', fromEmail: '' }
  );
  const [saved, setSaved] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('حجم الصورة يجب أن يكون أقل من 2 ميجابايت');
      return;
    }
    const reader = new FileReader();
    reader.onload = ev => setAvatar(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const flash = (msg: string) => {
    setSaved(msg);
    setTimeout(() => setSaved(''), 2500);
  };

  const handleSaveProfile = () => {
    updateUser(user.id, { name, email, phone, bio, avatar });
    onUpdate();
    flash('تم حفظ البيانات بنجاح');
  };

  const handleChangePassword = () => {
    if (oldPass !== user.password) {
      alert('كلمة المرور الحالية غير صحيحة');
      return;
    }
    if (newPass.length < 6) {
      alert('كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل');
      return;
    }
    if (newPass !== confirmPass) {
      alert('كلمتا المرور غير متطابقتين');
      return;
    }
    updateUser(user.id, { password: newPass });
    setOldPass('');
    setNewPass('');
    setConfirmPass('');
    onUpdate();
    flash('تم تغيير كلمة المرور');
  };

  const handleSaveEmail = () => {
    setEmailConfig(emailCfg);
    flash('تم حفظ إعدادات الإيميل');
  };

  const tabs = [
    { id: 'profile', label: 'الملف الشخصي', icon: UserIcon },
    { id: 'security', label: 'الأمان', icon: Lock },
    ...(user.role === 'admin' ? [{ id: 'email', label: 'إعدادات الإيميل', icon: Bell }] : []),
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold mb-1">الإعدادات</h1>
        <p className="text-slate-400">إدارة بياناتك الشخصية وتفضيلاتك</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 overflow-x-auto">
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
              className={`flex items-center gap-2 px-4 py-3 font-medium whitespace-nowrap transition border-b-2 ${
                tab === t.id
                  ? 'text-indigo-400 border-indigo-500'
                  : 'text-slate-400 border-transparent hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {saved && (
        <div className="flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 px-4 py-3 rounded-xl">
          <CheckCircle2 className="w-5 h-5" />
          {saved}
        </div>
      )}

      {/* Profile Tab */}
      {tab === 'profile' && (
        <div className="space-y-6">
          {/* Avatar */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h2 className="font-bold text-lg mb-4">الصورة الشخصية</h2>
            <div className="flex items-center gap-6">
              <div className="relative group">
                <img
                  src={avatar || '/images/default-avatar.png'}
                  className="w-28 h-28 rounded-full object-cover border-4 border-indigo-500/30"
                />
                <button
                  onClick={() => fileRef.current?.click()}
                  className="absolute inset-0 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition flex items-center justify-center"
                >
                  <Camera className="w-7 h-7 text-white" />
                </button>
              </div>
              <div className="flex-1">
                <button
                  onClick={() => fileRef.current?.click()}
                  className="bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 px-4 py-2 rounded-lg font-medium transition flex items-center gap-2"
                >
                  <Camera className="w-4 h-4" />
                  تغيير الصورة
                </button>
                <p className="text-xs text-slate-400 mt-2">JPG, PNG - أقصى حجم 2 ميجابايت</p>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {/* Personal info */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-lg mb-2">البيانات الشخصية</h2>
            <Field icon={UserIcon} label="الاسم" value={name} onChange={setName} />
            <Field icon={Mail} label="البريد الإلكتروني" value={email} onChange={setEmail} type="email" />
            <Field icon={Phone} label="رقم الهاتف" value={phone} onChange={setPhone} />
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4" /> نبذة عنك
              </label>
              <textarea
                value={bio}
                onChange={e => setBio(e.target.value)}
                rows={3}
                className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500 transition resize-none"
                placeholder="اكتب نبذة قصيرة عنك..."
              />
            </div>
            <button
              onClick={handleSaveProfile}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-500/30 transition"
            >
              <Save className="w-5 h-5" />
              حفظ التغييرات
            </button>
          </div>
        </div>
      )}

      {/* Security Tab */}
      {tab === 'security' && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="font-bold text-lg mb-2">تغيير كلمة المرور</h2>
          <PasswordField 
            icon={Lock} 
            label="كلمة المرور الحالية" 
            value={oldPass} 
            onChange={setOldPass} 
            show={showOldPass}
            onToggle={() => setShowOldPass(!showOldPass)}
          />
          <PasswordField 
            icon={Lock} 
            label="كلمة المرور الجديدة" 
            value={newPass} 
            onChange={setNewPass}
            show={showNewPass}
            onToggle={() => setShowNewPass(!showNewPass)}
          />
          <PasswordField 
            icon={Lock} 
            label="تأكيد كلمة المرور" 
            value={confirmPass} 
            onChange={setConfirmPass}
            show={showConfirmPass}
            onToggle={() => setShowConfirmPass(!showConfirmPass)}
          />
          <button
            onClick={handleChangePassword}
            className="bg-white text-[#0a1128] hover:bg-slate-100 font-semibold px-6 py-3 rounded-xl flex items-center gap-2 transition"
          >
            <Save className="w-5 h-5" />
            تحديث كلمة المرور
          </button>
        </div>
      )}

      {/* Email config Tab */}
      {tab === 'email' && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="font-bold text-lg mb-2">إعدادات إرسال الإيميل (EmailJS)</h2>
          <p className="text-sm text-slate-400">
            للحصول على المفاتيح، أنشئ حساباً مجانياً على{' '}
            <a href="https://www.emailjs.com" target="_blank" className="text-indigo-400 underline">
              emailjs.com
            </a>{' '}
            ثم أنشئ Service و Template واحصل على Public Key.
          </p>
          <Field
            icon={Mail}
            label="Service ID"
            value={emailCfg.serviceId}
            onChange={v => setEmailCfgState({ ...emailCfg, serviceId: v })}
          />
          <Field
            icon={Mail}
            label="Template ID"
            value={emailCfg.templateId}
            onChange={v => setEmailCfgState({ ...emailCfg, templateId: v })}
          />
          <Field
            icon={Lock}
            label="Public Key"
            value={emailCfg.publicKey}
            onChange={v => setEmailCfgState({ ...emailCfg, publicKey: v })}
          />
          <div className="bg-slate-900/50 rounded-xl p-4 text-xs text-slate-400 border border-white/5 space-y-2">
            <p className="font-bold text-slate-300">لمهام - متغيرات Template:</p>
            <p className="font-mono text-indigo-300">{`{{to_email}}, {{to_name}}, {{task_title}}, {{deadline}}, {{description}}`}</p>
            <p className="font-bold text-slate-300 pt-3">لإعادة تعيين كلمة المرور - متغيرات Template:</p>
            <p className="font-mono text-indigo-300">{`{{to_email}}, {{to_name}}, {{reset_token}}, {{new_password}}, {{company_name}}`}</p>
          </div>
          <button
            onClick={handleSaveEmail}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-500/30 transition"
          >
            <Save className="w-5 h-5" />
            حفظ الإعدادات
          </button>
        </div>
      )}
    </div>
  );
};

const Field = ({ icon: Icon, label, value, onChange, type = 'text' }: { icon: any; label: string; value: string; onChange: (v: string) => void; type?: string }) => (
  <div>
    <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
      <Icon className="w-4 h-4" /> {label}
    </label>
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500 transition"
    />
  </div>
);

const PasswordField = ({ 
  icon: Icon, 
  label, 
  value, 
  onChange, 
  show, 
  onToggle 
}: { 
  icon: any; 
  label: string; 
  value: string; 
  onChange: (v: string) => void; 
  show: boolean;
  onToggle: () => void;
}) => (
  <div>
    <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
      <Icon className="w-4 h-4" /> {label}
    </label>
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-3 pr-11 pl-12 text-white focus:outline-none focus:border-indigo-500 transition"
      />
      <button
        type="button"
        onClick={onToggle}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
      >
        {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
      </button>
    </div>
  </div>
);
