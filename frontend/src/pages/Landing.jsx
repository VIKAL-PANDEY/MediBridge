import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useLanguage } from '../context/LanguageContext';
import { FiArrowRight, FiShield, FiCalendar, FiActivity, FiVideo, FiStar, FiCheck } from 'react-icons/fi';

const features = [
  { icon: '🤖', key: 'feature_ai', color: 'from-violet-500 to-purple-600' },
  { icon: '📅', key: 'feature_book', color: 'from-blue-500 to-cyan-600' },
  { icon: '📋', key: 'feature_records', color: 'from-emerald-500 to-teal-600' },
  { icon: '🎥', key: 'feature_video', color: 'from-orange-500 to-red-500' },
];

const stats = [
  { label: 'Verified Doctors', value: '500+' },
  { label: 'Patients Served', value: '10,000+' },
  { label: 'Specializations', value: '45+' },
  { label: 'Cities Covered', value: '150+' },
];

const specializations = [
  'Cardiologist', 'Neurologist', 'Dermatologist', 'Pediatrician',
  'Gynecologist', 'Orthopedist', 'Psychiatrist', 'Pulmonologist',
  'Endocrinologist', 'Gastroenterologist', 'Urologist', 'ENT Specialist',
];

const Landing = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-hero-pattern text-white">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900/90 via-slate-900/80 to-slate-900/95" />
        
        {/* Decorative circles */}
        <div className="absolute top-20 right-20 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-64 h-64 bg-accent-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-500/20 border border-primary-400/30 rounded-full text-primary-300 text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-accent-400 rounded-full animate-pulse-slow" />
              Trusted Telemedicine Platform
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              {t('landing.hero_title')}
            </h1>
            <p className="text-lg text-slate-300 mb-10 leading-relaxed max-w-2xl">
              {t('landing.hero_subtitle')}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/register" className="btn-primary text-base px-8 py-4 flex items-center gap-2">
                Get Started Free <FiArrowRight />
              </Link>
              <Link to="/patient/ai-checker" className="btn-secondary text-base px-8 py-4 flex items-center gap-2 bg-white/10 border-white/20 text-white hover:bg-white/20">
                {t('landing.cta_symptom')} <FiActivity />
              </Link>
            </div>
            <div className="flex items-center gap-6 mt-10">
              <div className="flex -space-x-2">
                {['👩‍⚕️', '👨‍⚕️', '👩‍⚕️', '👨‍⚕️'].map((em, i) => (
                  <div key={i} className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center text-sm border-2 border-slate-800">{em}</div>
                ))}
              </div>
              <div className="text-sm text-slate-300">
                <span className="text-white font-semibold">500+ doctors</span> ready to help
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-primary-600 dark:bg-primary-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center text-white">
                <div className="text-3xl font-extrabold">{stat.value}</div>
                <div className="text-primary-200 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
              Everything you need for better health
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
              MediBridge brings together cutting-edge technology and compassionate care to make quality healthcare accessible to all.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.key} className="card-hover group cursor-default">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform`}>
                  {f.icon}
                </div>
                <h3 className="font-bold text-slate-800 dark:text-white mb-2">{t(`landing.${f.key}`)}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{t(`landing.${f.key}_desc`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specializations */}
      <section className="py-16 bg-white dark:bg-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white mb-3">Find Your Specialist</h2>
            <p className="text-slate-500 dark:text-slate-400">Browse across 45+ medical specializations</p>
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            {specializations.map((spec) => (
              <Link
                key={spec}
                to={`/doctors?specialization=${spec}`}
                className="px-4 py-2.5 bg-slate-50 dark:bg-slate-700 hover:bg-primary-50 dark:hover:bg-primary-900/30 border border-slate-200 dark:border-slate-600 hover:border-primary-200 dark:hover:border-primary-700 rounded-full text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-primary-700 dark:hover:text-primary-400 transition-all"
              >
                {spec}
              </Link>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/doctors" className="btn-primary inline-flex items-center gap-2">
              View All Doctors <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gradient-to-br from-primary-50 to-blue-50 dark:from-slate-900 dark:to-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-3">How MediBridge Works</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Create Account', desc: 'Sign up as a patient or doctor in 2 minutes', icon: '👤' },
              { step: '02', title: 'Find Doctor', desc: 'Search by specialty, location, or symptoms', icon: '🔍' },
              { step: '03', title: 'Book & Pay', desc: 'Choose a slot and pay securely online', icon: '📅' },
              { step: '04', title: 'Get Consulted', desc: 'Video call or chat with your doctor', icon: '🎥' },
            ].map((item) => (
              <div key={item.step} className="relative card text-center">
                <div className="text-4xl mb-3">{item.icon}</div>
                <div className="absolute -top-3 -right-3 w-8 h-8 bg-primary-600 text-white text-xs font-bold rounded-full flex items-center justify-center">{item.step}</div>
                <h3 className="font-bold text-slate-800 dark:text-white mb-2">{item.title}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 bg-white dark:bg-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-4">Your Health, Your Privacy</h2>
              <p className="text-slate-500 dark:text-slate-400 mb-6">We take security and privacy seriously. Your medical data is encrypted and shared only with your explicit consent.</p>
              <div className="space-y-3">
                {[
                  'End-to-end encryption for all records',
                  'HIPAA-compliant data storage',
                  'Explicit consent before sharing',
                  'Verified doctor badges',
                  'Secure payment gateway',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                    <div className="w-5 h-5 bg-emerald-100 dark:bg-emerald-900/40 rounded-full flex items-center justify-center">
                      <FiCheck className="text-emerald-600 dark:text-emerald-400" size={12} />
                    </div>
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: <FiShield size={24} className="text-primary-600 dark:text-primary-400" />, title: 'Data Encrypted', sub: 'AES-256 encryption' },
                { icon: <FiStar size={24} className="text-amber-500" />, title: '4.9 Rating', sub: 'From 2000+ patients' },
                { icon: <FiCalendar size={24} className="text-emerald-600 dark:text-emerald-400" />, title: '24/7 Booking', sub: 'Any time, any day' },
                { icon: <FiVideo size={24} className="text-violet-600 dark:text-violet-400" />, title: 'HD Video', sub: 'Crystal clear calls' },
              ].map((item) => (
                <div key={item.title} className="card-hover flex flex-col items-center text-center gap-2">
                  <div className="w-12 h-12 bg-slate-50 dark:bg-slate-700 rounded-2xl flex items-center justify-center">{item.icon}</div>
                  <div className="font-bold text-slate-800 dark:text-white text-sm">{item.title}</div>
                  <div className="text-slate-500 dark:text-slate-400 text-xs">{item.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-800 dark:to-primary-900">
        <div className="max-w-4xl mx-auto px-4 text-center text-white">
          <h2 className="text-3xl lg:text-4xl font-extrabold mb-4">Start your healthcare journey today</h2>
          <p className="text-primary-100 mb-8 text-lg">Join thousands of patients who trust MediBridge for their healthcare needs.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/register?role=patient" className="bg-white text-primary-700 hover:bg-primary-50 font-bold px-8 py-4 rounded-xl transition-all shadow-md text-base flex items-center gap-2">
              Join as Patient <FiArrowRight />
            </Link>
            <Link to="/register?role=doctor" className="bg-primary-500 dark:bg-primary-700 hover:bg-primary-400 dark:hover:bg-primary-600 text-white border border-primary-400 dark:border-primary-600 font-bold px-8 py-4 rounded-xl transition-all text-base">
              Join as Doctor
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 dark:bg-slate-950 text-slate-400 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-bold text-white text-xl">
              <span>🏥</span> MediBridge
            </div>
            <div className="text-sm">© 2025 MediBridge. All rights reserved. Built with ❤️ for healthcare access.</div>
            <div className="flex gap-6 text-sm">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
