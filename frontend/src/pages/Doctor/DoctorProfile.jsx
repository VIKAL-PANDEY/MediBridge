import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { FiSave } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIME_OPTIONS = ['06:00','06:30','07:00','07:30','08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30','20:00'];

const DoctorProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/doctor/profile').then((r) => setProfile(r.data.profile));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/doctor/profile', profile);
      toast.success('Profile updated!');
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  if (!profile) return <DashboardLayout><div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"/></div></DashboardLayout>;

  return (
    <DashboardLayout title="Doctor Profile" subtitle="Update your professional information">
      <form onSubmit={handleSave} className="max-w-2xl space-y-6">
        <div className="card">
          <h3 className="font-bold text-slate-800 dark:text-white mb-4">Professional Info</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { label: 'Full Name', key: 'name' },
              { label: 'Specialization', key: 'specialization' },
              { label: 'Sub-Specialization', key: 'subSpecialization' },
              { label: 'Hospital / Clinic', key: 'hospital' },
              { label: 'Experience (years)', key: 'experience', type: 'number' },
              { label: 'Consultation Fee (₹)', key: 'consultationFee', type: 'number' },
              { label: 'Registration Number', key: 'registrationNumber' },
            ].map(({ label, key, type }) => (
              <div key={key}>
                <label className="label">{label}</label>
                <input type={type || 'text'} className="input" value={profile?.[key] || ''}
                  onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value }))} />
              </div>
            ))}
          </div>
          <div className="mt-4">
            <label className="label">Bio</label>
            <textarea className="input resize-none" rows={3} value={profile.bio || ''}
              onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))} placeholder="Brief professional description..." />
          </div>
          <div className="mt-4">
            <label className="label">Languages (comma separated)</label>
            <input className="input" value={(profile.languages || []).join(', ')}
              onChange={(e) => setProfile((p) => ({ ...p, languages: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) }))} />
          </div>
        </div>

        <div className="card">
          <h3 className="font-bold text-slate-800 dark:text-white mb-4">Location</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {[{ label: 'City', key: 'city' }, { label: 'State', key: 'state' }, { label: 'Pincode', key: 'pincode' }].map(({ label, key }) => (
              <div key={key}>
                <label className="label">{label}</label>
                <input className="input" value={profile.location?.[key] || ''}
                  onChange={(e) => setProfile((p) => ({ ...p, location: { ...p.location, [key]: e.target.value } }))} />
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

export default DoctorProfile;
