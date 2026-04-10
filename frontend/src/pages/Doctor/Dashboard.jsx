import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { SkeletonList, SkeletonCard } from '../../components/SkeletonLoader';
import StatusBadge from '../../components/StatusBadge';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { FiDollarSign, FiUsers, FiCalendar, FiCheck, FiX, FiCheckCircle } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [profile, setProfile] = useState(null);
  const [earnings, setEarnings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [filter, setFilter] = useState('pending');

  useEffect(() => {
    const fetch = async () => {
      try {
        const [profRes, earnRes, apptRes] = await Promise.all([
          api.get('/doctor/profile'),
          api.get('/doctor/earnings'),
          api.get(`/appointments/get?status=${filter}`),
        ]);
        setProfile(profRes.data.profile);
        setEarnings(earnRes.data);
        setAppointments(apptRes.data.appointments || []);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  useEffect(() => {
    api.get(`/appointments/get?status=${filter}`)
      .then((r) => setAppointments(r.data.appointments || []))
      .catch(() => {});
  }, [filter]);

  const updateAppointment = async (id, status, extra = {}) => {
    try {
      await api.put(`/appointments/update/${id}`, { status, ...extra });
      setAppointments((prev) => prev.map((a) => a._id === id ? { ...a, status } : a));
      toast.success(`Appointment ${status}`);
    } catch (e) {
      toast.error('Failed to update appointment');
    }
  };

  const earningsChart = earnings?.monthlyBreakdown
    ? Object.entries(earnings.monthlyBreakdown).slice(-6).map(([month, amount]) => ({ month, amount }))
    : [];

  return (
    <DashboardLayout>
      <div className="flex justify-between items-start mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome, Dr. {user?.name?.split(' ').pop()} 👨‍⚕️</h1>
          <p className="text-slate-500 text-sm mt-1">
            {profile?.isVerified && <span className="badge-verified mr-2">✓ Verified</span>}
            {profile?.specialization}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${profile?.isOnline ? 'bg-emerald-400' : 'bg-slate-300'}`} />
          <span className="text-sm text-slate-600 dark:text-slate-400">{profile?.isOnline ? 'Online' : 'Offline'}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
        {['overview', 'appointments', 'earnings'].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${activeTab === tab ? 'bg-white dark:bg-slate-700 text-primary-700 dark:text-primary-300 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {loading ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />) : (
              <>
                <div className="card">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center"><FiDollarSign className="text-primary-600" /></div>
                    <span className="text-sm text-slate-500">Total Earnings</span>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-800 dark:text-white">₹{(earnings?.totalEarnings || 0).toLocaleString()}</div>
                </div>
                <div className="card">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center"><FiUsers className="text-emerald-600" /></div>
                    <span className="text-sm text-slate-500">Consultations</span>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-800 dark:text-white">{earnings?.totalConsultations || 0}</div>
                </div>
                <div className="card">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center"><FiCalendar className="text-amber-600" /></div>
                    <span className="text-sm text-slate-500">Rating</span>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-800 dark:text-white">{profile?.rating?.toFixed(1) || 'N/A'}</div>
                </div>
                <div className="card">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center"><FiDollarSign className="text-violet-600" /></div>
                    <span className="text-sm text-slate-500">Consult Fee</span>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-800 dark:text-white">₹{profile?.consultationFee || 0}</div>
                </div>
              </>
            )}
          </div>

          {earningsChart.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-slate-800 dark:text-white mb-4">Monthly Earnings</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={earningsChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(val) => `₹${val}`} />
                  <Bar dataKey="amount" fill="#1a5ef1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div>
            <h3 className="font-semibold text-slate-800 dark:text-white mb-3">Pending Approvals</h3>
            {loading ? <SkeletonList rows={2} /> : (
              <PendingAppts appointments={appointments.filter(a => a.status === 'pending')} onUpdate={updateAppointment} />
            )}
          </div>
        </div>
      )}

      {activeTab === 'appointments' && (
        <div className="animate-fade-in">
          <div className="flex gap-2 mb-4 flex-wrap">
            {['pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
              <button key={s} onClick={() => setFilter(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize border transition-all ${filter === s ? 'bg-primary-600 text-white border-primary-600' : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300'}`}>
                {s}
              </button>
            ))}
          </div>
          <PendingAppts appointments={appointments} onUpdate={updateAppointment} showAll />
        </div>
      )}

      {activeTab === 'earnings' && (
        <div className="space-y-4 animate-fade-in">
          <div className="grid grid-cols-2 gap-4">
            <div className="card"><div className="text-slate-500 text-sm">Total</div><div className="text-3xl font-extrabold mt-1">₹{(earnings?.totalEarnings || 0).toLocaleString()}</div></div>
            <div className="card"><div className="text-slate-500 text-sm">Sessions</div><div className="text-3xl font-extrabold mt-1">{earnings?.totalConsultations || 0}</div></div>
          </div>
          {earningsChart.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-slate-800 dark:text-white mb-4">Monthly Breakdown</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={earningsChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(val) => `₹${val.toLocaleString()}`} />
                  <Bar dataKey="amount" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

const PendingAppts = ({ appointments, onUpdate, showAll }) => {
  if (!appointments.length) return <div className="card text-center py-8 text-slate-500 dark:text-slate-400 text-sm">No appointments found</div>;
  return (
    <div className="space-y-3">
      {appointments.map((appt) => (
        <div key={appt._id} className="card">
          <div className="flex items-start gap-4 flex-wrap">
            <div className="w-11 h-11 bg-slate-100 rounded-2xl flex items-center justify-center text-xl flex-shrink-0">👤</div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-slate-800 dark:text-white">{appt.patient?.name}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {new Date(appt.appointmentDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} • {appt.slot?.startTime} • {appt.type}
              </div>
              {appt.symptoms && <div className="text-xs text-slate-400 mt-1 line-clamp-1">Symptoms: {appt.symptoms}</div>}
              <div className="text-xs font-medium text-emerald-700 mt-1">₹{appt.consultationFee} • {appt.paymentStatus}</div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <StatusBadge status={appt.status} />
              {appt.status === 'pending' && (
                <div className="flex gap-2">
                  <button onClick={() => onUpdate(appt._id, 'confirmed')} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-semibold hover:bg-emerald-200">
                    <FiCheck size={12} /> Accept
                  </button>
                  <button onClick={() => onUpdate(appt._id, 'rejected')} className="flex items-center gap-1 px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-xs font-semibold hover:bg-red-200">
                    <FiX size={12} /> Reject
                  </button>
                </div>
              )}
              {appt.status === 'confirmed' && (
                <button onClick={() => onUpdate(appt._id, 'completed')} className="flex items-center gap-1 px-3 py-1.5 bg-primary-100 text-primary-700 rounded-lg text-xs font-semibold hover:bg-primary-200">
                  <FiCheckCircle size={12} /> Complete
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DoctorDashboard;
