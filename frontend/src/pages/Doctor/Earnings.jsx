import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../api/axiosInstance';
import { FiDollarSign, FiUsers, FiTrendingUp, FiCalendar, FiArrowUpRight, FiArrowDownRight } from 'react-icons/fi';
import StatusBadge from '../../components/StatusBadge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Earnings = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/doctor/earnings')
      .then((r) => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const chartData = data?.monthlyBreakdown
    ? Object.entries(data.monthlyBreakdown).map(([month, amount]) => ({ month, amount }))
    : [];

  const thisMonth = chartData.length > 0 ? chartData[chartData.length - 1]?.amount || 0 : 0;
  const lastMonth = chartData.length > 1 ? chartData[chartData.length - 2]?.amount || 0 : 0;
  const monthGrowth = lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth * 100).toFixed(1) : 0;
  const isGrowthPositive = Number(monthGrowth) >= 0;

  const stats = [
    { label: 'Total Earnings', value: `₹${(data?.totalEarnings || 0).toLocaleString()}`, icon: <FiDollarSign />, color: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400' },
    { label: 'Consultations', value: data?.totalConsultations || 0, icon: <FiUsers />, color: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400' },
    { label: 'Avg per Session', value: data?.totalConsultations ? `₹${Math.round(data.totalEarnings / data.totalConsultations)}` : '—', icon: <FiTrendingUp />, color: 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-400' },
    { label: 'This Month', value: `₹${thisMonth.toLocaleString()}`, icon: <FiCalendar />, color: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400' },
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg p-3 text-sm">
          <div className="text-slate-500 dark:text-slate-400 mb-1">{label}</div>
          <div className="font-bold text-emerald-600 dark:text-emerald-400">₹{payload[0].value.toLocaleString()}</div>
        </div>
      );
    }
    return null;
  };

  return (
    <DashboardLayout title="Earnings Dashboard" subtitle="Track your consultation earnings and payment history">
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-primary-200 dark:border-primary-800 border-t-primary-600 dark:border-t-primary-400 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-6 max-w-4xl">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="card">
                <div className={`w-10 h-10 ${s.color} rounded-xl flex items-center justify-center mb-3`}>
                  {s.icon}
                </div>
                <div className="text-2xl font-extrabold text-slate-800 dark:text-white">{s.value}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Growth Indicator */}
          {chartData.length > 1 && (
            <div className={`card flex items-center gap-3 border-l-4 ${isGrowthPositive ? 'border-emerald-400' : 'border-red-400'}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isGrowthPositive ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                {isGrowthPositive ? <FiArrowUpRight className="text-emerald-600 dark:text-emerald-400" /> : <FiArrowDownRight className="text-red-600 dark:text-red-400" />}
              </div>
              <div>
                <div className={`text-sm font-bold ${isGrowthPositive ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                  {isGrowthPositive ? '+' : ''}{monthGrowth}% vs last month
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Monthly earnings growth</div>
              </div>
            </div>
          )}

          {/* Monthly Chart */}
          {chartData.length > 0 ? (
            <div className="card">
              <h3 className="font-semibold text-slate-800 dark:text-white mb-5">Monthly Earnings</h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid, #f1f5f9)" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="amount" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="card text-center py-12">
              <div className="text-4xl mb-3">💰</div>
              <div className="text-slate-600 dark:text-slate-300 font-medium mb-1">No earnings yet</div>
              <div className="text-slate-400 dark:text-slate-500 text-sm">Start accepting appointments to begin earning!</div>
            </div>
          )}

          {/* Recent Transactions */}
          {data?.recentTransactions?.length > 0 && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-800 dark:text-white">Recent Consultations</h3>
                <span className="text-xs text-slate-400 dark:text-slate-500">{data.recentTransactions.length} transactions</span>
              </div>
              <div className="space-y-3">
                {data.recentTransactions.slice(0, 10).map((appt) => (
                  <div key={appt._id} className="flex items-center gap-4 py-2 border-b border-slate-50 dark:border-slate-700/50 last:border-0">
                    <div className="w-9 h-9 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center text-lg flex-shrink-0">👤</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                        {new Date(appt.appointmentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                      <div className="text-xs text-slate-400 dark:text-slate-500">{appt.slot?.startTime} • {appt.type}</div>
                    </div>
                    <StatusBadge status={appt.paymentStatus} />
                    <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400 ml-2">+₹{appt.consultationFee}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default Earnings;
