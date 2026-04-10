import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import {
  FiMapPin, FiStar, FiPhone, FiNavigation, FiClock,
  FiRefreshCw, FiExternalLink, FiTruck, FiPackage
} from 'react-icons/fi';

const NearbyPharmacies = () => {
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [radiusKm, setRadiusKm] = useState(10);
  const [mapLoaded, setMapLoaded] = useState(false);

  const fetchPharmacies = useCallback(async (lat, lng) => {
    setLoading(true);
    try {
      const params = lat && lng
        ? `?lat=${lat}&lng=${lng}&radiusKm=${radiusKm}`
        : '';
      const res = await api.get(`/pharmacy/nearby${params}`);
      setPharmacies(res.data.pharmacies || []);
    } catch {
      toast.error('Failed to load pharmacies');
    } finally {
      setLoading(false);
    }
  }, [radiusKm]);

  useEffect(() => {
    // Auto-try to get location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          fetchPharmacies(latitude, longitude);
        },
        () => fetchPharmacies()
      );
    } else {
      fetchPharmacies();
    }
  }, []);

  const openInMaps = (pharmacy) => {
    if (pharmacy.location?.coordinates?.length === 2) {
      const [lng, lat] = pharmacy.location.coordinates;
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`, '_blank');
    } else {
      const q = encodeURIComponent(`${pharmacy.name}, ${pharmacy.address}`);
      window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, '_blank');
    }
  };

  const openMapView = () => {
    if (userLocation) {
      window.open(
        `https://www.google.com/maps/search/pharmacy/@${userLocation.lat},${userLocation.lng},14z`,
        '_blank'
      );
    } else {
      window.open('https://www.google.com/maps/search/pharmacy+near+me', '_blank');
    }
  };

  const getCurrentDayKey = () => {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[new Date().getDay()];
  };

  const getTodayHours = (pharmacy) => {
    const key = getCurrentDayKey();
    const h = pharmacy.operatingHours?.[key];
    if (!h || h.isClosed) return 'Closed Today';
    if (h.open && h.close) return `${h.open} – ${h.close}`;
    if (pharmacy.isOnline) return '24/7 Online';
    return 'Hours vary';
  };

  return (
    <DashboardLayout title="Nearby Pharmacies" subtitle="Find pharmacies and get directions instantly">
      {/* Map Banner */}
      <div className="bg-gradient-to-br from-teal-600 via-emerald-600 to-green-700 rounded-3xl p-6 mb-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at 80% 50%, white 0%, transparent 60%)'
        }} />
        <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <FiMapPin size={20} />
              </div>
              <div>
                <h2 className="text-xl font-extrabold">Pharmacy Map</h2>
                <p className="text-emerald-200 text-sm">
                  {userLocation
                    ? `📍 Using your location · ${radiusKm}km radius`
                    : '📍 Enable location for accurate results'}
                </p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="px-3 py-2 rounded-xl bg-white/20 border border-white/30 text-white text-sm focus:outline-none"
            >
              {[5, 10, 15, 25, 50].map((r) => (
                <option key={r} value={r} className="text-slate-800">{r} km radius</option>
              ))}
            </select>
            <button
              onClick={() => fetchPharmacies(userLocation?.lat, userLocation?.lng)}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 border border-white/30 rounded-xl text-sm font-medium transition-all"
            >
              <FiRefreshCw size={14} /> Refresh
            </button>
            <button
              onClick={openMapView}
              className="flex items-center gap-2 px-4 py-2 bg-white text-teal-700 font-bold rounded-xl hover:bg-teal-50 text-sm transition-all"
            >
              <FiExternalLink size={14} /> Open in Maps
            </button>
          </div>
        </div>

        {/* Embedded static map placeholder */}
        <div
          className="mt-4 rounded-2xl overflow-hidden border-2 border-white/20 cursor-pointer hover:border-white/40 transition-all"
          onClick={openMapView}
          style={{ height: '160px', background: 'rgba(0,0,0,0.2)' }}
        >
          {userLocation ? (
            <iframe
              title="pharmacy-map"
              width="100%"
              height="160"
              style={{ border: 0, filter: 'brightness(0.9)' }}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps/embed/v1/search?key=AIzaSyD-9tSrke72PouQMnMX-a7eZSW0jkFMBWY&q=pharmacy&center=${userLocation.lat},${userLocation.lng}&zoom=14`}
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="text-4xl mb-2">🗺️</div>
                <p className="text-white/70 text-sm">Click to open Google Maps</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pharmacy List */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded mb-3 w-3/4" />
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded mb-2" />
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pharmacies.map((pharmacy) => (
            <PharmacyCard
              key={pharmacy._id}
              pharmacy={pharmacy}
              onNavigate={() => openInMaps(pharmacy)}
              todayHours={getTodayHours(pharmacy)}
            />
          ))}
        </div>
      )}

      {!loading && pharmacies.length === 0 && (
        <div className="card text-center py-16">
          <div className="text-5xl mb-4">🏥</div>
          <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-2">No pharmacies found</h3>
          <p className="text-slate-400 text-sm">Try increasing the radius or enable your location.</p>
        </div>
      )}
    </DashboardLayout>
  );
};

const PharmacyCard = ({ pharmacy, onNavigate, todayHours }) => (
  <div className="card hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
    <div className="flex items-start justify-between mb-3">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center text-xl">
          {pharmacy.isOnline ? '🌐' : '🏪'}
        </div>
        <div>
          <h3 className="font-bold text-slate-800 dark:text-white text-sm">{pharmacy.name}</h3>
          <div className="flex items-center gap-1 text-xs text-amber-500 mt-0.5">
            <FiStar size={11} />
            <span className="font-semibold">{pharmacy.rating?.toFixed(1)}</span>
          </div>
        </div>
      </div>
      {pharmacy.distanceKm !== undefined && pharmacy.distanceKm !== null && (
        <div className="text-right">
          <div className="text-sm font-bold text-primary-700 dark:text-primary-400">{pharmacy.distanceKm} km</div>
          <div className="text-xs text-slate-400 dark:text-slate-500">away</div>
        </div>
      )}
    </div>

    <div className="space-y-1.5 mb-4 text-sm text-slate-500 dark:text-slate-400">
      <div className="flex items-start gap-2">
        <FiMapPin size={13} className="mt-0.5 flex-shrink-0 text-slate-400" />
        <span className="text-xs">{pharmacy.address}, {pharmacy.city}</span>
      </div>
      {pharmacy.phone && (
        <div className="flex items-center gap-2">
          <FiPhone size={13} className="text-slate-400" />
          <a href={`tel:${pharmacy.phone}`} className="text-xs text-primary-600 dark:text-primary-400 hover:underline">{pharmacy.phone}</a>
        </div>
      )}
      <div className="flex items-center gap-2">
        <FiClock size={13} className="text-slate-400" />
        <span className="text-xs">{todayHours}</span>
      </div>
    </div>

    <div className="flex flex-wrap gap-2 mb-4">
      {pharmacy.isOpenNow && (
        <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-full text-xs font-semibold">
          ● Open Now
        </span>
      )}
      {pharmacy.isOnline && (
        <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-xs font-semibold">
          🌐 Online
        </span>
      )}
      {pharmacy.deliveryAvailable && (
        <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full text-xs font-semibold flex items-center gap-1">
          <FiTruck size={10} /> Delivery
        </span>
      )}
      {pharmacy.medicines?.length > 0 && (
        <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 rounded-full text-xs font-medium flex items-center gap-1">
          <FiPackage size={10} /> {pharmacy.medicines.length} items
        </span>
      )}
    </div>

    <button
      onClick={onNavigate}
      className="w-full flex items-center justify-center gap-2 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold transition-all"
    >
      <FiNavigation size={14} /> Get Directions
    </button>
  </div>
);

export default NearbyPharmacies;
