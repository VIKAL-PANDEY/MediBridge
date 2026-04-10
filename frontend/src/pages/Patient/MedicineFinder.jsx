import { useState, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import {
  FiSearch, FiMapPin, FiStar, FiClock, FiPackage, FiAlertCircle,
  FiTruck, FiExternalLink, FiFilter, FiAward, FiPhone, FiMail,
  FiNavigation, FiShoppingBag, FiChevronDown, FiChevronUp, FiCheckCircle
} from 'react-icons/fi';

const SORT_OPTIONS = [
  { value: 'price', label: '💰 Lowest Price' },
  { value: 'distance', label: '📍 Nearest First' },
  { value: 'rating', label: '⭐ Highest Rated' },
];

const DAY_KEYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const MedicineFinder = () => {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState('price');
  const [userLocation, setUserLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [expandedPharmacy, setExpandedPharmacy] = useState(null);
  const [filterInStock, setFilterInStock] = useState(false);
  const [filterOnline, setFilterOnline] = useState(false);
  const [filterDelivery, setFilterDelivery] = useState(false);

  // Auto-search if q param provided (from AIChecker)
  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setQuery(q);
      // trigger search after mount
      setTimeout(() => {
        handleSearchWithQuery(q);
      }, 100);
    }
  }, []);

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) return toast.error('Geolocation not supported');
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationLoading(false);
        toast.success('Location detected!');
      },
      () => {
        setLocationLoading(false);
        toast.error('Could not get location. Results will show without distance.');
      }
    );
  }, []);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return toast.error('Enter a medicine name');
    await handleSearchWithQuery(query);
  };

  const handleSearchWithQuery = async (q) => {
    if (!q?.trim()) return;
    setLoading(true);
    setSearched(false);
    try {
      const res = await api.post('/pharmacy/search-medicine', {
        medicineName: q.trim(),
        sortBy,
        ...(userLocation ? { userLat: userLocation.lat, userLng: userLocation.lng } : {}),
      });
      setResults(res.data.results || []);
      setSearched(true);
    } catch {
      toast.error('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Apply client-side filters
  const filteredResults = results.filter((r) => {
    if (filterInStock && !r.medicine.inStock) return false;
    if (filterOnline && !r.pharmacy.isOnline) return false;
    if (filterDelivery && !r.pharmacy.deliveryAvailable) return false;
    return true;
  });

  const openGoogleMaps = (pharmacy) => {
    if (pharmacy.coordinates?.length === 2) {
      const [lng, lat] = pharmacy.coordinates;
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
    } else {
      const q = encodeURIComponent(`${pharmacy.name}, ${pharmacy.address}`);
      window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, '_blank');
    }
  };

  const formatHours = (hours) => {
    if (!hours || hours.isClosed) return 'Closed';
    if (hours.open && hours.close) return `${hours.open} – ${hours.close}`;
    return 'Open';
  };

  const popularMeds = [
    'Paracetamol', 'Ibuprofen', 'Amoxicillin', 'Cetirizine', 'Azithromycin',
    'Metformin', 'Pantoprazole', 'Vitamin C', 'Vitamin D', 'Atorvastatin'
  ];

  return (
    <DashboardLayout title="Medicine Finder" subtitle="Search & compare medicine prices across pharmacies">
      {/* Hero Search */}
      <div className="bg-gradient-to-br from-primary-600 via-primary-700 to-indigo-700 rounded-3xl p-8 mb-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at 70% 50%, white 0%, transparent 60%)'
        }} />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <FiShoppingBag size={20} />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold">AI Medicine Finder</h2>
              <p className="text-primary-200 text-sm">Compare prices · Find nearby · Get directions</p>
            </div>
          </div>

          <form onSubmit={handleSearch} className="mt-6 flex gap-3 flex-wrap">
            <div className="flex-1 min-w-[200px] relative">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                id="medicine-search-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medicine name, brand, or generic..."
                className="w-full pl-11 pr-4 py-3.5 rounded-xl border-0 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-3 focus:ring-white/30 text-sm font-medium"
              />
            </div>
            <button
              type="button"
              onClick={getLocation}
              disabled={locationLoading}
              className="flex items-center gap-2 px-4 py-3.5 bg-white/20 hover:bg-white/30 border border-white/30 rounded-xl text-sm font-medium transition-all"
            >
              <FiMapPin size={16} />
              {locationLoading ? 'Locating...' : userLocation ? '📍 Located' : 'Use Location'}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3.5 bg-white text-primary-700 font-bold rounded-xl hover:bg-primary-50 transition-all shadow-lg text-sm"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>

          {/* Quick medds */}
          <div className="mt-4 flex flex-wrap gap-2">
            {popularMeds.map((med) => (
              <button
                key={med}
                type="button"
                onClick={() => { setQuery(med); }}
                className="px-3 py-1 bg-white/15 hover:bg-white/25 rounded-full text-xs font-medium transition-all border border-white/20"
              >
                {med}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filters + Sort Row */}
      <div className="flex flex-wrap gap-3 mb-6 items-center">
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <FiFilter size={15} /> Filters:
        </div>
        {[
          { label: '✅ In Stock', key: 'stock', active: filterInStock, toggle: () => setFilterInStock(!filterInStock) },
          { label: '🌐 Online Store', key: 'online', active: filterOnline, toggle: () => setFilterOnline(!filterOnline) },
          { label: '🚚 Delivery', key: 'delivery', active: filterDelivery, toggle: () => setFilterDelivery(!filterDelivery) },
        ].map((f) => (
          <button
            key={f.key}
            onClick={f.toggle}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              f.active
                ? 'bg-primary-600 text-white border-primary-600'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-primary-300'
            }`}
          >
            {f.label}
          </button>
        ))}

        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => { setSortBy(e.target.value); if (searched) handleSearch(); }}
            className="text-sm px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-400"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Results */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
          <p className="text-slate-500 dark:text-slate-400 text-sm">Searching across pharmacies...</p>
        </div>
      )}

      {searched && !loading && filteredResults.length === 0 && (
        <div className="card text-center py-16">
          <div className="text-5xl mb-4">💊</div>
          <h3 className="font-bold text-slate-700 dark:text-slate-200 text-lg mb-2">No results found</h3>
          <p className="text-slate-400 dark:text-slate-500 text-sm">
            Try a different name, brand, or generic name.
          </p>
        </div>
      )}

      {filteredResults.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              <span className="font-bold text-slate-700 dark:text-white">{filteredResults.length}</span> results for "<span className="text-primary-600 dark:text-primary-400 font-semibold">{query}</span>"
            </p>
          </div>

          {filteredResults.map((result, idx) => (
            <MedicineResultCard
              key={`${result.pharmacy.id}-${result.medicine.id}-${idx}`}
              result={result}
              isExpanded={expandedPharmacy === `${result.pharmacy.id}-${idx}`}
              onToggle={() => setExpandedPharmacy(
                expandedPharmacy === `${result.pharmacy.id}-${idx}` ? null : `${result.pharmacy.id}-${idx}`
              )}
              onNavigate={() => openGoogleMaps(result.pharmacy)}
            />
          ))}
        </div>
      )}

      {!searched && !loading && (
        <div className="card text-center py-16 bg-gradient-to-br from-slate-50 to-primary-50/30 dark:from-slate-800 dark:to-slate-800">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="font-bold text-slate-700 dark:text-slate-200 text-lg mb-2">Find Your Medicine</h3>
          <p className="text-slate-400 dark:text-slate-500 text-sm max-w-sm mx-auto">
            Search by medicine name, brand, or generic name to compare prices and availability across pharmacies.
          </p>
        </div>
      )}
    </DashboardLayout>
  );
};

// ─── Medicine Result Card ─────────────────────────────────────────────────────

const MedicineResultCard = ({ result, isExpanded, onToggle, onNavigate }) => {
  const { medicine, pharmacy, distance, travelTimeMinutes, isBestValue } = result;
  const DAY_KEYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  const formatHours = (h) => {
    if (!h || h.isClosed) return 'Closed';
    if (h.open && h.close) return `${h.open} – ${h.close}`;
    return 'Open';
  };

  return (
    <div className={`card transition-all duration-200 ${isBestValue ? 'ring-2 ring-emerald-400 dark:ring-emerald-500' : ''}`}>
      {/* Best Value Banner */}
      {isBestValue && (
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl px-3 py-2 mb-4 border border-emerald-100 dark:border-emerald-800">
          <FiAward size={14} />
          🏆 Best Value — Optimal price + proximity
        </div>
      )}

      <div className="flex items-start gap-4 flex-wrap">
        {/* Medicine Info */}
        <div className="flex-1 min-w-[200px]">
          <div className="flex items-start gap-3">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 text-2xl ${
              medicine.inStock
                ? 'bg-emerald-50 dark:bg-emerald-900/30'
                : 'bg-slate-100 dark:bg-slate-700'
            }`}>
              💊
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white">{medicine.name}</h3>
              {medicine.brand && (
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Brand: <span className="font-medium">{medicine.brand}</span>
                  {medicine.genericName && ` · Generic: ${medicine.genericName}`}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                  medicine.inStock
                    ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300'
                }`}>
                  {medicine.inStock ? <><FiCheckCircle size={10} /> In Stock ({medicine.stock})</> : '⚠️ Out of Stock'}
                </span>
                {medicine.requiresPrescription && (
                  <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded-full text-xs font-semibold">
                    📋 Prescription Required
                  </span>
                )}
                <span className="text-xs text-slate-400 dark:text-slate-500">per {medicine.unit}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Price */}
        <div className="text-right">
          <div className="text-2xl font-extrabold text-primary-700 dark:text-primary-400">₹{medicine.price}</div>
          <div className="text-xs text-slate-400 dark:text-slate-500">per {medicine.unit}</div>
        </div>
      </div>

      {/* Pharmacy Row */}
      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg bg-blue-50 dark:bg-blue-900/30">
              {pharmacy.isOnline ? '🌐' : '🏪'}
            </div>
            <div>
              <div className="font-semibold text-slate-800 dark:text-white text-sm">{pharmacy.name}</div>
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <span className="flex items-center gap-1">
                  <FiStar size={11} className="text-amber-400" /> {pharmacy.rating.toFixed(1)}
                </span>
                {distance !== null && (
                  <span className="flex items-center gap-1">
                    <FiMapPin size={11} /> {distance} km
                  </span>
                )}
                {travelTimeMinutes && (
                  <span className="flex items-center gap-1">
                    <FiClock size={11} /> ~{travelTimeMinutes} min
                  </span>
                )}
                {pharmacy.isOpenNow !== undefined && (
                  <span className={pharmacy.isOpenNow ? 'text-emerald-500' : 'text-red-400'}>
                    {pharmacy.isOpenNow ? '● Open Now' : '● Closed'}
                  </span>
                )}
                {pharmacy.deliveryAvailable && (
                  <span className="flex items-center gap-1 text-blue-500">
                    <FiTruck size={11} /> Delivery
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {pharmacy.isPhysical && (
              <button
                onClick={onNavigate}
                className="flex items-center gap-1.5 px-3 py-2 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-xl text-xs font-semibold hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-all border border-primary-100 dark:border-primary-800"
              >
                <FiNavigation size={13} /> Navigate
              </button>
            )}
            <button
              onClick={onToggle}
              className="flex items-center gap-1 px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-medium hover:bg-slate-200 dark:hover:bg-slate-600 transition-all"
            >
              Details {isExpanded ? <FiChevronUp size={13} /> : <FiChevronDown size={13} />}
            </button>
          </div>
        </div>

        {/* Expanded Details */}
        {isExpanded && (
          <div className="mt-4 grid sm:grid-cols-2 gap-4 animate-fade-in">
            {/* Contact */}
            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 space-y-2 text-sm">
              <div className="font-semibold text-slate-700 dark:text-slate-200 mb-2">📞 Contact & Address</div>
              {pharmacy.ownerName && (
                <div className="text-slate-600 dark:text-slate-400">Owner: <span className="font-medium text-slate-700 dark:text-slate-200">{pharmacy.ownerName}</span></div>
              )}
              {pharmacy.phone && (
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <FiPhone size={13} />
                  <a href={`tel:${pharmacy.phone}`} className="text-primary-600 dark:text-primary-400 hover:underline">{pharmacy.phone}</a>
                </div>
              )}
              {pharmacy.email && (
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <FiMail size={13} />
                  <a href={`mailto:${pharmacy.email}`} className="text-primary-600 dark:text-primary-400 hover:underline text-xs">{pharmacy.email}</a>
                </div>
              )}
              <div className="flex items-start gap-2 text-slate-600 dark:text-slate-400">
                <FiMapPin size={13} className="mt-0.5 flex-shrink-0" />
                <span>{pharmacy.address}{pharmacy.pincode ? ` – ${pharmacy.pincode}` : ''}</span>
              </div>
            </div>

            {/* Hours */}
            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 text-sm">
              <div className="font-semibold text-slate-700 dark:text-slate-200 mb-2">🕐 Operating Hours</div>
              {pharmacy.isOnline ? (
                <div className="text-emerald-600 dark:text-emerald-400 font-medium">24/7 Online Store</div>
              ) : (
                <div className="space-y-1">
                  {DAY_KEYS.map((day) => {
                    const h = pharmacy.operatingHours?.[day];
                    const istoday = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase() === day;
                    return (
                      <div key={day} className={`flex justify-between ${istoday ? 'text-primary-600 dark:text-primary-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>
                        <span className="capitalize">{day.slice(0, 3)}</span>
                        <span>{formatHours(h)}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicineFinder;
