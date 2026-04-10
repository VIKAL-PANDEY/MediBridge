import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2, FiClock, FiSave, FiCalendar, FiInfo } from 'react-icons/fi';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_FULL = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
const TIME_OPTIONS = [
  '06:00','06:30','07:00','07:30','08:00','08:30','09:00','09:30',
  '10:00','10:30','11:00','11:30','12:00','12:30','13:00','13:30',
  '14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30',
  '18:00','18:30','19:00','19:30','20:00','20:30','21:00',
];

const Availability = () => {
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [newSlot, setNewSlot] = useState({ day: 'Mon', startTime: '09:00', endTime: '09:30' });

  useEffect(() => {
    api.get('/doctor/availability')
      .then((r) => setAvailability(r.data.availability || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const addSlot = () => {
    const duplicate = availability.some(
      (s) => s.day === newSlot.day && s.startTime === newSlot.startTime
    );
    if (duplicate) return toast.error('This slot already exists');
    if (newSlot.startTime >= newSlot.endTime) return toast.error('End time must be after start time');
    setAvailability((prev) => [...prev, { ...newSlot, isAvailable: true }]);
    toast.success(`Slot added for ${newSlot.day}`);
  };

  const removeSlot = (idx) => {
    setAvailability((prev) => prev.filter((_, i) => i !== idx));
  };

  const toggleSlot = (idx) => {
    setAvailability((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, isAvailable: !s.isAvailable } : s))
    );
  };

  const saveAvailability = async () => {
    setSaving(true);
    try {
      await api.put('/doctor/availability', { availability });
      toast.success('Availability saved!');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const slotsByDay = DAYS.reduce((acc, day) => {
    acc[day] = availability.filter((s) => s.day === day);
    return acc;
  }, {});

  const totalSlots = availability.length;
  const activeSlots = availability.filter(s => s.isAvailable).length;

  return (
    <DashboardLayout title="Manage Availability" subtitle="Set the days and time slots when you are available for consultations">
      <div className="max-w-3xl space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="card text-center py-4">
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white">{totalSlots}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Total Slots</div>
          </div>
          <div className="card text-center py-4">
            <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{activeSlots}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Active</div>
          </div>
          <div className="card text-center py-4">
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white">
              {DAYS.filter(d => slotsByDay[d]?.some(s => s.isAvailable)).length}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Days Active</div>
          </div>
        </div>

        {/* Add Slot */}
        <div className="card border-2 border-primary-100 dark:border-primary-800">
          <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <FiPlus className="text-primary-600 dark:text-primary-400" /> Add New Slot
          </h3>
          <div className="flex flex-wrap gap-3 items-end">
            <div>
              <label className="label">Day</label>
              <select className="input w-28" value={newSlot.day}
                onChange={(e) => setNewSlot((p) => ({ ...p, day: e.target.value }))}>
                {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Start Time</label>
              <select className="input w-28" value={newSlot.startTime}
                onChange={(e) => setNewSlot((p) => ({ ...p, startTime: e.target.value }))}>
                {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">End Time</label>
              <select className="input w-28" value={newSlot.endTime}
                onChange={(e) => setNewSlot((p) => ({ ...p, endTime: e.target.value }))}>
                {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <button onClick={addSlot} className="btn-primary flex items-center gap-2 self-end">
              <FiPlus /> Add Slot
            </button>
          </div>
        </div>

        {/* Info tip */}
        <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/15 rounded-xl border border-blue-100 dark:border-blue-800/50">
          <FiInfo className="text-blue-500 dark:text-blue-400 flex-shrink-0 mt-0.5" size={16} />
          <p className="text-xs text-blue-700 dark:text-blue-300">Toggle slots on/off without deleting them. Don't forget to click <strong>Save Availability</strong> to persist changes.</p>
        </div>

        {/* Slots by Day */}
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-10 h-10 border-4 border-primary-200 dark:border-primary-800 border-t-primary-600 dark:border-t-primary-400 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {DAYS.map((day) => (
              <div key={day} className="card">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                    <FiCalendar size={14} className="text-slate-400 dark:text-slate-500" />
                    {DAY_FULL[day]}
                  </h4>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${slotsByDay[day].length > 0 ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500'}`}>
                    {slotsByDay[day].length} slot{slotsByDay[day].length !== 1 ? 's' : ''}
                  </span>
                </div>
                {slotsByDay[day].length === 0 ? (
                  <p className="text-xs text-slate-300 dark:text-slate-600 italic">No slots</p>
                ) : (
                  <div className="space-y-2">
                    {slotsByDay[day].map((slot, idx) => {
                      const globalIdx = availability.findIndex(
                        (s) => s.day === slot.day && s.startTime === slot.startTime
                      );
                      return (
                        <div key={idx}
                          className={`flex items-center justify-between px-3 py-2 rounded-xl border transition-all ${
                            slot.isAvailable
                              ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 line-through'
                          }`}>
                          <div className="flex items-center gap-2 text-sm">
                            <FiClock size={13} />
                            {slot.startTime} – {slot.endTime}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleSlot(globalIdx)}
                              title={slot.isAvailable ? 'Mark unavailable' : 'Mark available'}
                              className={`w-8 h-4 rounded-full border transition-all relative ${
                                slot.isAvailable ? 'bg-emerald-500 border-emerald-500' : 'bg-slate-200 dark:bg-slate-600 border-slate-300 dark:border-slate-500'
                              }`}>
                              <span className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-all ${
                                slot.isAvailable ? 'left-4' : 'left-0.5'
                              }`} />
                            </button>
                            <button onClick={() => removeSlot(globalIdx)}
                              className="p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 transition-all">
                              <FiTrash2 size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <button onClick={saveAvailability} disabled={saving} className="btn-primary flex items-center gap-2 w-full sm:w-auto">
          <FiSave /> {saving ? 'Saving...' : 'Save Availability'}
        </button>
      </div>
    </DashboardLayout>
  );
};

export default Availability;
