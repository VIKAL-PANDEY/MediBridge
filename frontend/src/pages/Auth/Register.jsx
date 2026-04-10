import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff } from 'react-icons/fi';

const Register = () => {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    role: searchParams.get('role') || 'patient',
    specialization: '', phone: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) return toast.error('Full name is required');
    if (!EMAIL_REGEX.test(form.email)) return toast.error('Please enter a valid email address');
    if (form.phone && form.phone.replace(/\D/g, '').length < 7)
      return toast.error('Please enter a valid phone number');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
    if (form.role === 'doctor' && !form.specialization.trim())
      return toast.error('Please enter your specialization');

    setLoading(true);
    try {
      const user = await register({
        name: form.name, email: form.email, password: form.password,
        role: form.role, phone: form.phone, specialization: form.specialization,
      });
      toast.success(`Welcome to MediBridge, ${user.name}! 🎉`);
      navigate(user.role === 'doctor' ? '/doctor/dashboard' : '/patient/dashboard');
    } catch (err) {
      const serverMessage = err.response?.data?.message;
      const statusCode = err.response?.status;
      if (!err.response) {
        toast.error('Cannot reach the server. Please check your connection or ensure the backend is running.');
      } else if (statusCode === 409) {
        toast.error(serverMessage || 'This email is already registered. Try logging in instead.');
      } else if (statusCode === 400) {
        toast.error(serverMessage || 'Please check your details and try again.');
      } else if (statusCode === 500) {
        toast.error('Server error. Please try again in a moment.');
      } else {
        toast.error(serverMessage || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-2xl font-bold text-primary-700 dark:text-primary-400">
            <span>🏥</span> MediBridge
          </Link>
        </div>

        <div className="glass-card p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t('auth.register_title')}</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">{t('auth.register_sub')}</p>
          </div>

          {/* Role Selection */}
          <div className="mb-6">
            <label className="label">{t('auth.role')}</label>
            <div className="grid grid-cols-2 gap-3">
              {['patient', 'doctor'].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, role }))}
                  className={`py-3 px-4 rounded-xl border-2 font-semibold text-sm transition-all capitalize ${
                    form.role === role
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                      : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-primary-200 dark:hover:border-primary-700'
                  }`}
                >
                  {role === 'patient' ? '👤 ' : '👨‍⚕️ '}{t(`auth.${role}`)}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label" htmlFor="name">{t('auth.name')}</label>
              <div className="relative">
                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input id="name" name="name" type="text" value={form.name}
                  onChange={handleChange} className="input pl-11" placeholder="Dr. Anjali Sharma" required />
              </div>
            </div>

            {form.role === 'doctor' && (
              <div>
                <label className="label">Specialization</label>
                <input name="specialization" type="text" value={form.specialization}
                  onChange={handleChange} className="input" placeholder="e.g. Cardiologist" />
              </div>
            )}

            <div>
              <label className="label" htmlFor="reg-email">{t('auth.email')}</label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input id="reg-email" name="email" type="email" value={form.email}
                  onChange={handleChange} className="input pl-11" placeholder="you@example.com" required />
              </div>
            </div>

            <div>
              <label className="label">Phone</label>
              <input name="phone" type="tel" value={form.phone}
                onChange={handleChange} className="input" placeholder="+91 XXXXX XXXXX" />
            </div>

            <div>
              <label className="label">{t('auth.password')}</label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input name="password" type={showPass ? 'text' : 'password'} value={form.password}
                  onChange={handleChange} className="input pl-11 pr-11" placeholder="Min 6 characters" required />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="label">{t('auth.confirm_password')}</label>
              <input name="confirmPassword" type="password" value={form.confirmPassword}
                onChange={handleChange} className="input" placeholder="Repeat password" required />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base mt-2">
              {loading ? 'Creating account...' : t('auth.register_btn')}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            {t('auth.have_account')}{' '}
            <Link to="/login" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">{t('auth.login_btn')}</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
