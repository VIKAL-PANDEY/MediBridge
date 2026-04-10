import { useState, useRef, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../api/axiosInstance';
import { useLanguage } from '../../context/LanguageContext';
import { FiMic, FiMicOff, FiSearch, FiAlertCircle, FiActivity, FiHeart, FiShield, FiPackage, FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';

const AIChecker = () => {
  const [symptoms, setSymptoms] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [suggestedMedicines, setSuggestedMedicines] = useState([]);
  const recognitionRef = useRef(null);
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Setup Web Speech API
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const r = new SpeechRecognition();
      r.continuous = false;
      r.interimResults = false;
      r.lang = 'en-IN';
      r.onresult = (e) => {
        setSymptoms((prev) => (prev + ' ' + e.results[0][0].transcript).trim());
        setListening(false);
      };
      r.onerror = () => { setListening(false); toast.error('Voice input not available'); };
      r.onend = () => setListening(false);
      recognitionRef.current = r;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) return toast.error('Voice input not supported in this browser');
    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
    } else {
      recognitionRef.current.start();
      setListening(true);
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!symptoms.trim()) return toast.error('Please describe your symptoms');
    setLoading(true);
    setResult(null);
    setSuggestedMedicines([]);
    try {
      const [symRes, medRes] = await Promise.allSettled([
        api.post('/ai/symptom-check', { symptoms }),
        api.post('/pharmacy/medicines-from-symptoms', { symptoms }),
      ]);
      if (symRes.status === 'fulfilled') setResult(symRes.value.data);
      if (medRes.status === 'fulfilled') setSuggestedMedicines(medRes.value.data.suggestedMedicines || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const riskColors = {
    High: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
    Medium: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800',
    Low: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800',
  };

  return (
    <DashboardLayout title={t('ai.title')} subtitle={t('ai.subtitle')}>
      <div className="max-w-2xl">
        {/* Info Banner */}
        <div className="card mb-6 border-l-4 border-primary-400 bg-primary-50/50 dark:bg-primary-900/10">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
              <FiActivity className="text-primary-600 dark:text-primary-400" size={18} />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-white text-sm">AI-Powered Symptom Analysis</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Describe your symptoms in detail for more accurate results. You can also use voice input.</p>
            </div>
          </div>
        </div>

        {/* Input Form */}
        <div className="card mb-6">
          <form onSubmit={handleAnalyze}>
            <label className="label">{t('ai.title')}</label>
            <div className="relative">
              <textarea
                id="symptom-input"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                className="input min-h-[120px] resize-none pr-14"
                placeholder={t('ai.input_placeholder')}
                rows={4}
              />
              <button
                type="button"
                onClick={toggleListening}
                className={`absolute right-3 top-3 p-2.5 rounded-xl transition-all ${listening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-100 dark:bg-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-500'}`}
                title={listening ? 'Stop listening' : 'Voice input'}
              >
                {listening ? <FiMicOff size={18} /> : <FiMic size={18} />}
              </button>
            </div>
            {listening && (
              <div className="mt-2 flex items-center gap-2 text-red-500 dark:text-red-400 text-sm animate-pulse">
                <span className="w-2 h-2 bg-red-500 dark:bg-red-400 rounded-full" />
                {t('ai.listening')}
              </div>
            )}
            <div className="flex gap-3 mt-4">
              <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
                {loading ? (
                  <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Analyzing...</>
                ) : (
                  <><FiSearch /> {t('ai.analyze_btn')}</>
                )}
              </button>
              {symptoms && (
                <button type="button" onClick={() => { setSymptoms(''); setResult(null); }} className="btn-ghost">Clear</button>
              )}
            </div>
          </form>
        </div>

        {/* Quick symptom chips */}
        <div className="card mb-6">
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">Common Symptoms</div>
          <div className="flex flex-wrap gap-2">
            {['Fever', 'Headache', 'Cough', 'Fatigue', 'Chest Pain', 'Nausea', 'Dizziness', 'Back Pain', 'Sore Throat', 'Rash'].map((s) => (
              <button key={s} type="button"
                onClick={() => setSymptoms((prev) => (prev ? prev + ', ' + s : s))}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-primary-100 dark:hover:bg-primary-900/30 hover:text-primary-700 dark:hover:text-primary-400 rounded-full text-xs font-medium text-slate-600 dark:text-slate-300 transition-all">
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-4 animate-slide-up">
            {!result.analysis?.success ? (
              <div className="card border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20">
                <div className="flex items-center gap-3 text-amber-700 dark:text-amber-400">
                  <FiAlertCircle size={20} /> {result.analysis.message}
                </div>
              </div>
            ) : (
              <>
                {/* Risk level */}
                <div className={`card border-2 ${riskColors[result.analysis.riskLevel] || ''}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg">{t('ai.results')}</h3>
                    <StatusBadge status={result.analysis.riskLevel} />
                  </div>
                  <div className="bg-white/70 dark:bg-slate-700/50 rounded-xl p-4 mb-3">
                    <div className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">{t('ai.risk')}</div>
                    <div className="font-bold text-lg text-slate-800 dark:text-white">{result.analysis.urgency}</div>
                  </div>
                </div>

                {/* Possible Conditions */}
                <div className="card">
                  <div className="flex items-center gap-2 mb-3">
                    <FiHeart className="text-blue-500" size={16} />
                    <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{t('ai.conditions')}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.analysis.possibleConditions.map((c) => (
                      <span key={c} className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium border border-blue-100 dark:border-blue-800">{c}</span>
                    ))}
                  </div>
                </div>

                {/* Recommended Specialists */}
                <div className="card">
                  <div className="flex items-center gap-2 mb-3">
                    <FiShield className="text-primary-500" size={16} />
                    <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{t('ai.specialist')}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.analysis.recommendedSpecialists.map((s) => (
                      <Link key={s} to={`/doctors?specialization=${s}`}
                        className="px-3 py-1.5 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-sm font-medium border border-primary-100 dark:border-primary-800 hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-all">
                        🔗 {s}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Self care */}
                {result.analysis.selfCare?.length > 0 && (
                  <div className="card bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800">
                    <div className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-3">Self Care Tips</div>
                    <ul className="space-y-1">
                      {result.analysis.selfCare.map((tip) => (
                        <li key={tip} className="text-sm text-emerald-800 dark:text-emerald-300 flex items-center gap-2"><span>•</span>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Suggested Medicines */}
                {suggestedMedicines.length > 0 && (
                  <div className="card border border-blue-100 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/10">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-blue-100 dark:bg-blue-900/40 rounded-lg flex items-center justify-center">
                          <FiPackage className="text-blue-600 dark:text-blue-400" size={14} />
                        </div>
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Suggested Medicines</span>
                      </div>
                      <Link
                        to="/patient/medicines"
                        className="flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 hover:underline font-medium"
                      >
                        Compare prices <FiArrowRight size={12} />
                      </Link>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {suggestedMedicines.map((med) => (
                        <button
                          key={med}
                          onClick={() => navigate(`/patient/medicines?q=${encodeURIComponent(med)}`)}
                          className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-700 rounded-full text-xs font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all flex items-center gap-1.5"
                        >
                          💊 {med}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-3">
                      ⚠️ Always consult a doctor before purchasing medications. Click any medicine to find prices and availability.
                    </p>
                  </div>
                )}

                {/* Disclaimer */}
                <div className="text-xs text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                  ⚠️ {result.analysis.disclaimer}
                </div>

                {/* Doctor Recommendations */}
                {result.doctorRecommendations?.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-slate-700 dark:text-slate-200 mb-3">Recommended Doctors</h4>
                    <div className="space-y-2">
                      {result.doctorRecommendations.map((doc) => (
                        <Link key={doc._id} to={`/book/${doc._id}`}
                          className="card-hover flex items-center gap-4">
                          <div className="w-11 h-11 bg-primary-100 dark:bg-primary-900/40 rounded-2xl flex items-center justify-center text-xl">👨‍⚕️</div>
                          <div className="flex-1">
                            <div className="font-semibold text-slate-800 dark:text-white">{doc.name}</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">{doc.specialization} • ₹{doc.consultationFee}</div>
                          </div>
                          <div className="text-primary-600 dark:text-primary-400 text-sm font-medium">Book →</div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AIChecker;
