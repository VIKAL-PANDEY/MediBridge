import { useState } from 'react';
import { FiPhoneCall, FiMapPin, FiShare2, FiX, FiAlertTriangle } from 'react-icons/fi';
import { useLanguage } from '../context/LanguageContext';

const EmergencyButton = () => {
  const [open, setOpen] = useState(false);
  const [locationShared, setLocationShared] = useState(false);
  const { t } = useLanguage();

  const handleShareLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          const mapsUrl = `https://maps.google.com/?q=${latitude},${longitude}`;
          navigator.clipboard.writeText(mapsUrl).catch(() => {});
          setLocationShared(true);
          setTimeout(() => setLocationShared(false), 3000);
        },
        () => alert('Location access denied. Please enable location.')
      );
    }
  };

  const mapsSearchUrl = `https://www.google.com/maps/search/hospitals+near+me`;

  return (
    <>
      <button
        id="emergency-btn"
        onClick={() => setOpen(true)}
        className="emergency-btn"
        title="Emergency"
        aria-label="Emergency Help"
      >
        <FiAlertTriangle size={22} />
      </button>

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md animate-slide-up">
            {/* Header */}
            <div className="bg-danger-500 rounded-t-3xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FiAlertTriangle size={28} className="animate-pulse" />
                  <div>
                    <h2 className="text-xl font-bold">{t('emergency.title')}</h2>
                    <p className="text-red-100 text-sm">Get immediate help</p>
                  </div>
                </div>
                <button onClick={() => setOpen(false)} className="p-2 rounded-full hover:bg-red-600">
                  <FiX size={20} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* Call Ambulance */}
              <a
                href="tel:108"
                className="flex items-center gap-4 p-4 bg-danger-50 border-2 border-danger-200 rounded-2xl hover:bg-danger-100 transition-all group"
                id="call-ambulance"
              >
                <div className="w-12 h-12 bg-danger-500 rounded-full flex items-center justify-center text-white">
                  <FiPhoneCall size={20} />
                </div>
                <div>
                  <div className="font-bold text-danger-700">Call Ambulance</div>
                  <div className="text-sm text-danger-500">Dial 108 (National Emergency)</div>
                </div>
              </a>

              {/* Find Hospitals Map */}
              <a
                href={mapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 bg-blue-50 border-2 border-blue-200 rounded-2xl hover:bg-blue-100 transition-all"
                id="find-hospitals"
              >
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white">
                  <FiMapPin size={20} />
                </div>
                <div>
                  <div className="font-bold text-blue-700">{t('emergency.hospitals')}</div>
                  <div className="text-sm text-blue-500">Open Google Maps</div>
                </div>
              </a>

              {/* Share Location */}
              <button
                onClick={handleShareLocation}
                className="flex items-center gap-4 p-4 bg-emerald-50 border-2 border-emerald-200 rounded-2xl hover:bg-emerald-100 transition-all w-full text-left"
                id="share-location"
              >
                <div className="w-12 h-12 bg-accent-500 rounded-full flex items-center justify-center text-white">
                  <FiShare2 size={20} />
                </div>
                <div>
                  <div className="font-bold text-emerald-700">{t('emergency.share_location')}</div>
                  <div className="text-sm text-emerald-500">
                    {locationShared ? '✅ Location copied to clipboard!' : 'Copy your GPS location'}
                  </div>
                </div>
              </button>

              {/* Emergency contacts */}
              <div className="border border-slate-100 rounded-2xl p-4">
                <div className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wide">Emergency Numbers (India)</div>
                <div className="grid grid-cols-2 gap-2">
                  {[['Ambulance', '108'], ['Police', '100'], ['Fire', '101'], ['Women Helpline', '1091']].map(([name, num]) => (
                    <a key={num} href={`tel:${num}`} className="flex justify-between items-center px-3 py-2 bg-slate-50 rounded-xl hover:bg-slate-100 text-sm">
                      <span className="text-slate-600">{name}</span>
                      <span className="font-bold text-primary-700">{num}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default EmergencyButton;
