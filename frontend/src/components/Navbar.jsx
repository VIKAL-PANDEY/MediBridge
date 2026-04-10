import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useAppSettings } from '../context/AppSettingsContext';
import {
  FiHome, FiCalendar, FiFileText, FiActivity, FiUser,
  FiMenu, FiX, FiLogOut, FiSun, FiMoon, FiZap, FiAlertCircle, FiGlobe, FiPackage, FiMapPin
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../api/axiosInstance';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { t, lang, supportedLanguages, switchLanguage } = useLanguage();
  const { darkMode, toggleDarkMode, lowBandwidth, toggleLowBandwidth } = useAppSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [sosLoading, setSosLoading] = useState(false);

  const isActive = (path) => location.pathname === path;

  const patientLinks = [
    { to: '/patient/dashboard', label: t('nav.dashboard'), icon: <FiHome /> },
    { to: '/doctors', label: t('nav.doctors'), icon: <FiActivity /> },
    { to: '/patient/ai-checker', label: 'AI Checker', icon: <FiZap /> },
    { to: '/patient/medicines', label: 'Medicines', icon: <FiPackage /> },
    { to: '/patient/pharmacies', label: 'Pharmacies', icon: <FiMapPin /> },
    { to: '/patient/records', label: t('nav.records'), icon: <FiFileText /> },
  ];

  const doctorLinks = [
    { to: '/doctor/dashboard', label: t('nav.dashboard'), icon: <FiHome /> },
    { to: '/doctor/availability', label: 'Availability', icon: <FiCalendar /> },
    { to: '/doctor/earnings', label: 'Earnings', icon: <FiActivity /> },
  ];

  const links = user?.role === 'doctor' ? doctorLinks : patientLinks;

  const handleLogout = () => {
    logout();
    navigate('/');
    setProfileOpen(false);
  };

  // Feature 3: Smart SOS Emergency
  const handleSOS = () => {
    if (!navigator.geolocation) {
      return toast.error('Geolocation is not supported by your browser');
    }

    setSosLoading(true);
    toast.loading('Fetching coordinates...', { id: 'sos-toast' });

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          toast.loading('Broadcasting emergency alert...', { id: 'sos-toast' });
          
          await api.post('/emergency/sos', {
            coords: { lat: latitude, lng: longitude },
            patientId: user?._id || 'ANONYMOUS'
          });

          toast.success('SOS Alert dispatched to nearest doctors!', { id: 'sos-toast', icon: '🚨' });
        } catch (err) {
          toast.error('Failed to dispatch SOS', { id: 'sos-toast' });
        } finally {
          setSosLoading(false);
        }
      },
      (err) => {
        toast.error('Failed to get location. Provide permissions.', { id: 'sos-toast' });
        setSosLoading(false);
      }
    );
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800 shadow-sm">
      <div className="w-full px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 font-bold text-xl text-primary-700 dark:text-primary-400 hover:opacity-80 transition-opacity">
            <span className="text-2xl">🏥</span>
            <span className="hidden sm:inline">MediBridge</span>
          </Link>

          {/* Navigation Wrapper */}
          <div className="flex items-center gap-4 justify-end flex-1">
            {/* Desktop Nav */}
            {user && (
              <div className="hidden lg:flex items-center gap-1">
                {links.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                      isActive(link.to)
                        ? 'bg-primary-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-primary-50 dark:hover:bg-slate-800 hover:text-primary-700 dark:hover:text-primary-400'
                    }`}
                  >
                    {link.icon} {link.label}
                  </Link>
                ))}
              </div>
            )}

            {/* Right side */}
            <div className="flex items-center gap-2">
            
            {/* Feature 3: SOS Button */}
            <button
              onClick={handleSOS}
              disabled={sosLoading}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-all animate-pulse shadow-md shadow-red-500/30"
            >
              <FiAlertCircle size={14} /> SOS
            </button>

            {/* Feature 5: Multi-Language Dropdown */}
            <div className="relative">
              <button
                onClick={() => { setLangOpen(!langOpen); setProfileOpen(false); }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition-all"
              >
                <FiGlobe size={14} /> <span className="uppercase">{lang}</span>
              </button>

              {langOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 py-2 z-50 max-h-64 overflow-y-auto custom-scrollbar animate-fade-in">
                  {supportedLanguages.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => { switchLanguage(l.code); setLangOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-sm transition-all ${lang === l.code ? 'text-primary-600 font-bold bg-primary-50 dark:bg-primary-900/30 dark:text-primary-400' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                    >
                      {l.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dark mode toggle */}
            <button onClick={toggleDarkMode} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all">
              {darkMode ? <FiSun size={16} /> : <FiMoon size={16} />}
            </button>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => { setProfileOpen(!profileOpen); setLangOpen(false); }}
                  className="flex items-center gap-2 px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                >
                  <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/50 rounded-full flex items-center justify-center text-primary-700 dark:text-primary-300 font-bold text-sm">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200 hidden sm:block truncate max-w-[100px]">{user.name?.split(' ')[0]}</span>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 py-2 z-50 animate-fade-in">
                    <Link
                      to={user.role === 'doctor' ? '/doctor/profile' : '/patient/profile'}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                      onClick={() => setProfileOpen(false)}
                    >
                      <FiUser size={14} /> {t('nav.profile')}
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-danger-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 w-full"
                    >
                      <FiLogOut size={14} /> {t('nav.logout')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 ml-1">
                <Link to="/login" className="btn-ghost text-sm py-2 px-3 sm:px-4">{t('nav.login')}</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-3 sm:px-4">{t('nav.register')}</Link>
              </div>
            )}

            {/* Mobile menu */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300">
              {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileOpen && (
          <div className="lg:hidden py-3 border-t border-slate-100 dark:border-slate-800 animate-slide-up">
            <button onClick={handleSOS} disabled={sosLoading} className="flex w-full items-center justify-center gap-2 px-4 py-3 bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 font-bold rounded-xl mb-3 animate-pulse">
              <FiAlertCircle /> Emergency SOS
            </button>
            {user && links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium mb-1 ${
                  isActive(link.to) ? 'bg-primary-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {link.icon} {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
