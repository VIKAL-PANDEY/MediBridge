import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2, FiUsers, FiHeart, FiEdit3 } from 'react-icons/fi';
import { SkeletonList } from '../../components/SkeletonLoader';

const FamilyProfiles = () => {
  const [members, setMembers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', relation: '', dob: '', bloodGroup: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/patient/profile')
      .then((r) => setMembers(r.data.profile?.familyMembers || []))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/patient/family', form);
      setMembers(res.data.familyMembers);
      setForm({ name: '', relation: '', dob: '', bloodGroup: '' });
      setShowForm(false);
      toast.success('Family member added');
    } catch { toast.error('Failed to add'); }
  };

  const handleRemove = async (id) => {
    if (!window.confirm('Remove this family member?')) return;
    try {
      const res = await api.delete(`/patient/family/${id}`);
      setMembers(res.data.familyMembers);
      toast.success('Removed');
    } catch { toast.error('Failed to remove'); }
  };

  const relationEmoji = { spouse: '💑', child: '👶', parent: '👴', sibling: '👫', other: '👤' };
  const relationColors = {
    spouse: 'bg-pink-100 dark:bg-pink-900/30',
    child: 'bg-blue-100 dark:bg-blue-900/30',
    parent: 'bg-amber-100 dark:bg-amber-900/30',
    sibling: 'bg-violet-100 dark:bg-violet-900/30',
    other: 'bg-slate-100 dark:bg-slate-700',
  };

  const getAge = (dob) => {
    if (!dob) return null;
    const diff = Date.now() - new Date(dob).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  };

  return (
    <DashboardLayout title="Family Profiles" subtitle="Manage health profiles for your family members">
      <div className="max-w-2xl">
        {/* Stats Bar */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="card text-center py-4">
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white">{members.length}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Total Members</div>
          </div>
          <div className="card text-center py-4">
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white">
              {members.filter(m => m.relation === 'child').length}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Children</div>
          </div>
          <div className="card text-center py-4">
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white">
              {members.filter(m => m.bloodGroup).length}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Blood Groups Set</div>
          </div>
        </div>

        <div className="flex justify-end mb-4">
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
            <FiPlus /> Add Family Member
          </button>
        </div>

        {showForm && (
          <div className="card mb-6 animate-slide-up border-2 border-primary-100 dark:border-primary-800">
            <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <FiHeart className="text-primary-500" /> Add Member
            </h3>
            <form onSubmit={handleAdd} className="grid sm:grid-cols-2 gap-4">
              <div><label className="label">Name</label><input className="input" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required /></div>
              <div>
                <label className="label">Relation</label>
                <select className="input" value={form.relation} onChange={(e) => setForm((p) => ({ ...p, relation: e.target.value }))} required>
                  <option value="">Select</option>
                  {['spouse', 'child', 'parent', 'sibling', 'other'].map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div><label className="label">Date of Birth</label><input type="date" className="input" value={form.dob} onChange={(e) => setForm((p) => ({ ...p, dob: e.target.value }))} /></div>
              <div><label className="label">Blood Group</label><input className="input" placeholder="e.g. O+" value={form.bloodGroup} onChange={(e) => setForm((p) => ({ ...p, bloodGroup: e.target.value }))} /></div>
              <div className="sm:col-span-2 flex gap-3">
                <button type="submit" className="btn-primary">Add Member</button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {loading ? <SkeletonList rows={3} /> : members.length > 0 ? (
          <div className="space-y-3">
            {members.map((m) => (
              <div key={m._id} className="card-hover flex items-center gap-4">
                <div className={`w-12 h-12 ${relationColors[m.relation] || 'bg-primary-100 dark:bg-primary-900/30'} rounded-2xl flex items-center justify-center text-2xl`}>
                  {relationEmoji[m.relation] || '👤'}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-slate-800 dark:text-white">{m.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 capitalize flex items-center flex-wrap gap-1">
                    <span className="badge text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">{m.relation}</span>
                    {m.bloodGroup && <span className="badge text-xs bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400">🩸 {m.bloodGroup}</span>}
                    {m.dob && <span className="text-slate-400 dark:text-slate-500 text-xs">• Age {getAge(m.dob)}</span>}
                  </div>
                </div>
                <button onClick={() => handleRemove(m._id)} className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-all">
                  <FiTrash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center py-16">
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-3xl mx-auto mb-4 flex items-center justify-center">
              <FiUsers size={28} className="text-primary-500 dark:text-primary-400" />
            </div>
            <div className="text-slate-600 dark:text-slate-300 font-medium mb-1">No family members added yet</div>
            <div className="text-slate-400 dark:text-slate-500 text-sm mb-4">Add your family members to manage their health profiles</div>
            <button onClick={() => setShowForm(true)} className="btn-primary inline-flex items-center gap-2 text-sm"><FiPlus />Add First Member</button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default FamilyProfiles;
