import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosInstance';
import {
  FiAlertCircle, FiMapPin, FiStar, FiClock, FiUser,
  FiRefreshCw, FiChevronRight, FiZap
} from 'react-icons/fi';

/**
 * AlternativeDoctors
 * Auto-triggers when a chosen doctor has no available slots for the chosen day/time.
 *
 * Props:
 *   originalDoctorId  – ID of the unavailable doctor
 *   specialization    – doctor's specialization (to find similar)
 *   symptoms          – patient symptoms (optional, for AI matching)
 *   day               – requested day (Mon/Tue/etc)
 *   onSelect          – callback when user picks an alternative
 */
const AlternativeDoctors = ({ originalDoctorId, specialization, symptoms, day, onSelect }) => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [reason, setReason] = useState('');

  useEffect(() => {
    // Try to get user location quietly
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {}
      );
    }
  }, []);

  useEffect(() => {
    fetchAlternatives();
  }, [originalDoctorId, specialization, day]);

  const fetchAlternatives = async () => {
    setLoading(true);
    try {
      const res = await api.post('/pharmacy/recommend-available-doctors', {
        originalDoctorId,
        specialization,
        symptoms,
        day,
        ...(userLocation ? { userLat: userLocation.lat, userLng: userLocation.lng } : {}),
      });
      setDoctors(res.data.alternativeDoctors || []);
      setReason(res.data.reason || '');
    } catch {
      // Silent fail – graceful degradation
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="mt-6 card border-2 border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-900/10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <div>
            <div className="font-semibold text-amber-700 dark:text-amber-400 text-sm">Finding available doctors...</div>
            <div className="text-xs text-amber-500 dark:text-amber-500">AI is searching for alternatives</div>
          </div>
        </div>
      </div>
    );
  }

  if (doctors.length === 0) return null;

  return (
    <div className="mt-6 animate-slide-up">
      {/* Alert banner */}
      <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 mb-4">
        <FiAlertCircle className="text-amber-500 flex-shrink-0 mt-0.5" size={18} />
        <div>
          <div className="font-semibold text-amber-700 dark:text-amber-400 text-sm">No slots available for selected time</div>
          <div className="text-xs text-amber-600 dark:text-amber-500 mt-0.5">
            Our AI found <strong>{doctors.length} alternative doctors</strong> available{day ? ` on ${day}` : ''} with similar specialization.
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-primary-100 dark:bg-primary-900/40 rounded-lg flex items-center justify-center">
            <FiZap className="text-primary-600 dark:text-primary-400" size={14} />
          </div>
          <span className="font-bold text-slate-700 dark:text-slate-200 text-sm">AI-Recommended Doctors</span>
        </div>
        <button
          onClick={fetchAlternatives}
          className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-all"
        >
          <FiRefreshCw size={12} /> Refresh
        </button>
      </div>

      <div className="space-y-3">
        {doctors.map((doc, idx) => (
          <AlternativeDoctorCard
            key={doc._id || idx}
            doctor={doc}
            onSelect={() => onSelect && onSelect(doc)}
            rank={idx + 1}
          />
        ))}
      </div>
    </div>
  );
};

const AlternativeDoctorCard = ({ doctor, onSelect, rank }) => {
  const openNavigate = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (doctor.location?.city) {
      const q = encodeURIComponent(`Dr ${doctor.name}, ${doctor.hospital || ''}, ${doctor.location.city}`);
      window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, '_blank');
    }
  };

  return (
    <div
      className={`card-hover flex items-start gap-4 cursor-pointer group ${rank === 1 ? 'ring-2 ring-primary-300 dark:ring-primary-700' : ''}`}
      onClick={onSelect}
    >
      {rank === 1 && (
        <div className="absolute top-3 right-3 px-2 py-0.5 bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 rounded-full text-xs font-bold">
          ⭐ Best Match
        </div>
      )}

      {/* Avatar */}
      <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0">
        👨‍⚕️
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-slate-800 dark:text-white text-sm">
            {doctor.userId?.name || doctor.name}
          </span>
          {doctor.isVerified && (
            <span className="px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs font-semibold">✓ Verified</span>
          )}
        </div>
        <div className="text-primary-600 dark:text-primary-400 text-xs font-medium mt-0.5">{doctor.specialization}</div>

        <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500 dark:text-slate-400">
          {doctor.rating > 0 && (
            <span className="flex items-center gap-1">
              <FiStar size={11} className="text-amber-400" /> {doctor.rating.toFixed(1)}
            </span>
          )}
          {doctor.experience > 0 && (
            <span className="flex items-center gap-1">
              <FiUser size={11} /> {doctor.experience} yrs
            </span>
          )}
          {doctor.distanceKm !== null && doctor.distanceKm !== undefined && (
            <span className="flex items-center gap-1">
              <FiMapPin size={11} /> {doctor.distanceKm} km away
            </span>
          )}
          {doctor.estimatedWaitMinutes && (
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <FiClock size={11} /> ~{doctor.estimatedWaitMinutes} min wait
            </span>
          )}
        </div>

        {/* Available slots */}
        {doctor.availableSlots?.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {doctor.availableSlots.slice(0, 3).map((slot, i) => (
              <span key={i} className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-full text-xs font-medium border border-emerald-100 dark:border-emerald-800">
                {slot.startTime}–{slot.endTime}
              </span>
            ))}
            {doctor.availableSlots.length > 3 && (
              <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-full text-xs">
                +{doctor.availableSlots.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Right side */}
      <div className="text-right flex-shrink-0">
        <div className="text-lg font-extrabold text-primary-700 dark:text-primary-400">₹{doctor.consultationFee}</div>
        <div className="text-xs text-slate-400 dark:text-slate-500 mb-2">per visit</div>

        <div className="flex gap-1.5 justify-end">
          {doctor.location?.city && (
            <button
              onClick={openNavigate}
              title="Navigate"
              className="p-1.5 bg-slate-100 dark:bg-slate-700 rounded-lg text-slate-500 dark:text-slate-300 hover:bg-primary-100 dark:hover:bg-primary-900/30 hover:text-primary-600 transition-all"
            >
              <FiMapPin size={13} />
            </button>
          )}
          <Link
            to={`/book/${doctor._id}`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-semibold transition-all"
          >
            Book <FiChevronRight size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AlternativeDoctors;
