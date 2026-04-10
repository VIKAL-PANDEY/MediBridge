import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { FiSave, FiUser } from 'react-icons/fi';

const PatientProfile = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/patient/profile')
      .then((r) => setProfile(r.data.profile))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/patient/profile', profile);
      await api.put('/user/profile', { name: profile.name });
      updateUser({ name: profile.name });
      toast.success('Profile updated!');
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  if (loading) return <DashboardLayout><div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"/></div></DashboardLayout>;

  return (
    <DashboardLayout title="My Profile" subtitle="View and update your personal health information">
      <form onSubmit={handleSave} className="max-w-2xl space-y-6">
        <div className="card">
          <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><FiUser /> Personal Information</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { label: 'Full Name', key: 'name', type: 'text' },
              { label: 'Date of Birth', key: 'dob', type: 'date' },
              { label: 'Blood Group', key: 'bloodGroup', type: 'text', placeholder: 'e.g. O+' },
              { label: 'Gender', key: 'gender', type: 'select', options: ['male', 'female', 'other'] },
              { label: 'Height (cm)', key: 'height', type: 'number' },
              { label: 'Weight (kg)', key: 'weight', type: 'number' },
            ].map(({ label, key, type, placeholder, options }) => (
              <div key={key}>
                <label className="label">{label}</label>
                {type === 'select' ? (
                  <select className="input" value={profile?.[key] || ''} onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value }))}>
                    <option value="">Select</option>
                    {options.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input type={type} className="input" placeholder={placeholder} value={profile?.[key] || ''}
                    onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value }))} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="font-bold text-slate-800 dark:text-white mb-4">Medical Information</h3>
          <div className="space-y-4">
            {[
              { label: 'Allergies (comma separated)', key: 'allergies', placeholder: 'penicillin, dust...' },
              { label: 'Chronic Conditions', key: 'chronicConditions', placeholder: 'diabetes, hypertension...' },
              { label: 'Current Medications', key: 'currentMedications', placeholder: 'metformin 500mg...' },
            ].map(({ label, key, placeholder }) => (
              <div key={key}>
                <label className="label">{label}</label>
                <input className="input" placeholder={placeholder}
                  value={(profile?.[key] || []).join(', ')}
                  onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) }))} />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="font-bold text-slate-800 dark:text-white mb-4">Emergency Contact</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            {[{ label: 'Name', key: 'name' }, { label: 'Relation', key: 'relation' }, { label: 'Phone', key: 'phone' }].map(({ label, key }) => (
              <div key={key}>
                <label className="label">{label}</label>
                <input className="input" value={profile?.emergencyContact?.[key] || ''}
                  onChange={(e) => setProfile((p) => ({ ...p, emergencyContact: { ...p.emergencyContact, [key]: e.target.value } }))} />
              </div>
            ))}
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
          <FiSave /> {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </DashboardLayout>
  );
};

export default PatientProfile;
