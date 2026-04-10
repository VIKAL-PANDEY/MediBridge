import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import AlternativeDoctors from '../../components/AlternativeDoctors';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { FiCalendar, FiClock, FiStar, FiMapPin, FiCreditCard, FiCheck, FiArrowRight, FiShield, FiAlertCircle } from 'react-icons/fi';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_FULL = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };

const BookAppointment = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [appointmentDate, setAppointmentDate] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [type, setType] = useState('video');
  const [step, setStep] = useState(1); // 1: select slot, 2: payment, 3: confirmed
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [createdAppt, setCreatedAppt] = useState(null);
  const [showAlternatives, setShowAlternatives] = useState(false);

  useEffect(() => {
    api.get(`/doctor/${doctorId}`)
      .then((r) => setDoctor(r.data.profile))
      .catch(() => toast.error('Doctor not found'))
      .finally(() => setLoading(false));
  }, [doctorId]);

  const availableSlotsForDay = doctor?.availability?.filter((s) => s.day === selectedDay && s.isAvailable) || [];

  const handleBooking = async () => {
    if (!selectedSlot || !appointmentDate) return toast.error('Please select a date and slot');
    setBooking(true);
    try {
      const res = await api.post('/appointments/create', {
        doctorId: doctor.userId?._id || doctor.userId,
        appointmentDate,
        slot: { day: selectedDay, startTime: selectedSlot.startTime, endTime: selectedSlot.endTime },
        type, symptoms,
        consultationFee: doctor.consultationFee,
      });
      setCreatedAppt(res.data.appointment);
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  const handlePayment = async () => {
    if (!createdAppt) return;
    try {
      const initRes = await api.post('/payment/initiate', { appointmentId: createdAppt._id });
      if (initRes.data.mode === 'mock') {
        // Mock payment flow
        await api.post('/payment/verify', {
          transactionId: initRes.data.transactionId,
          mock: true,
          razorpayPaymentId: `mock_pay_${Date.now()}`,
        });
        toast.success('Payment successful! Appointment confirmed.');
        setStep(3);
      } else {
        // Real Razorpay flow
        const options = {
          key: initRes.data.key,
          amount: initRes.data.amount,
          currency: 'INR',
          name: 'MediBridge',
          description: `Consultation with Dr. ${doctor.name}`,
          order_id: initRes.data.orderId,
          handler: async (response) => {
            await api.post('/payment/verify', {
              transactionId: initRes.data.transactionId,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature,
            });
            toast.success('Payment confirmed!');
            setStep(3);
          },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (err) {
      toast.error('Payment failed');
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-primary-200 dark:border-primary-800 border-t-primary-600 dark:border-t-primary-400 rounded-full animate-spin" />
    </div>
  );

  if (!doctor) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center gap-4">
      <div className="text-5xl">😕</div>
      <div className="text-slate-500 dark:text-slate-400 font-medium">Doctor not found</div>
      <button onClick={() => navigate('/doctors')} className="btn-primary text-sm">Browse Doctors</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Doctor Card */}
        <div className="card mb-6">
          <div className="flex items-start gap-5 flex-wrap">
            <div className="w-20 h-20 bg-primary-100 dark:bg-primary-900/40 rounded-3xl flex items-center justify-center text-4xl">👨‍⚕️</div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">{doctor.name}</h1>
                {doctor.isVerified && <span className="badge-verified">✓ Verified</span>}
              </div>
              <div className="text-primary-600 dark:text-primary-400 font-medium">{doctor.specialization}</div>
              <div className="flex flex-wrap gap-4 mt-2 text-sm text-slate-600 dark:text-slate-400">
                {doctor.experience > 0 && <span>🕐 {doctor.experience} yrs experience</span>}
                {doctor.rating > 0 && <span>⭐ {doctor.rating.toFixed(1)} rating</span>}
                {doctor.location?.city && <span className="flex items-center gap-1"><FiMapPin size={13} />{doctor.location.city}</span>}
              </div>
              {doctor.bio && <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">{doctor.bio}</p>}
            </div>
            <div className="text-right">
              <div className="text-2xl font-extrabold text-primary-700 dark:text-primary-400">₹{doctor.consultationFee}</div>
              <div className="text-xs text-slate-400 dark:text-slate-500">per consultation</div>
            </div>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-3 mb-6">
          {['Select Slot', 'Payment', 'Confirmed'].map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step > i ? 'bg-emerald-500 text-white' : step === i + 1 ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500'}`}>
                {step > i ? <FiCheck size={14} /> : i + 1}
              </div>
              <span className={`text-sm font-medium ${step === i + 1 ? 'text-primary-700 dark:text-primary-400' : 'text-slate-400 dark:text-slate-500'}`}>{label}</span>
              {i < 2 && <div className={`w-8 h-0.5 mx-1 ${step > i + 1 ? 'bg-emerald-400' : 'bg-slate-200 dark:bg-slate-700'}`} />}
            </div>
          ))}
        </div>

        {/* Step 1: Slot Selection */}
        {step === 1 && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <FiCalendar className="text-primary-500" size={16} /> Appointment Details
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="label">Appointment Date</label>
                  <input type="date" className="input" min={new Date().toISOString().split('T')[0]}
                    value={appointmentDate} onChange={(e) => setAppointmentDate(e.target.value)} />
                </div>
                <div>
                  <label className="label">Type</label>
                  <div className="flex gap-2">
                    {['video', 'audio', 'in-person'].map((t) => (
                      <button key={t} onClick={() => setType(t)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium capitalize border transition-all ${type === t ? 'bg-primary-600 text-white border-primary-600' : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-primary-200 dark:hover:border-primary-700'}`}>
                        {t === 'video' ? '🎥' : t === 'audio' ? '📞' : '🏥'} {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label">Symptoms (optional)</label>
                  <textarea className="input resize-none" rows={3} value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)} placeholder="Briefly describe your symptoms..." />
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <FiClock className="text-primary-500" size={16} /> Available Slots
              </h3>
              {doctor.availability?.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-3xl mb-2">📅</div>
                  <div className="text-slate-400 dark:text-slate-500 text-sm">No availability set by this doctor</div>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {DAYS.filter((d) => doctor.availability?.some((s) => s.day === d && s.isAvailable)).map((day) => (
                      <button key={day} onClick={() => { setSelectedDay(day); setSelectedSlot(null); setShowAlternatives(false); }}
                        className={`flex flex-col items-center px-3 py-2 rounded-xl text-sm font-semibold border transition-all ${selectedDay === day ? 'bg-primary-600 text-white border-primary-600' : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-primary-200 dark:hover:border-primary-700'}`}>
                        <span className="text-xs opacity-70">{DAY_FULL[day]?.slice(0, 3)}</span>
                        <span>{day}</span>
                      </button>
                    ))}
                  </div>
                  {selectedDay && availableSlotsForDay.length === 0 && (
                    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
                      <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-sm font-semibold mb-2">
                        <FiAlertCircle size={16} /> No slots available for {DAY_FULL[selectedDay]}
                      </div>
                      <button
                        onClick={() => setShowAlternatives(true)}
                        className="text-xs text-primary-600 dark:text-primary-400 hover:underline font-medium flex items-center gap-1"
                      >
                        🤖 Find alternative doctors with AI →
                      </button>
                    </div>
                  )}
                  {selectedDay && availableSlotsForDay.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs text-slate-400 dark:text-slate-500 mb-2">{availableSlotsForDay.length} slot{availableSlotsForDay.length !== 1 ? 's' : ''} available</div>
                      <div className="flex flex-wrap gap-2">
                        {availableSlotsForDay.map((slot, i) => (
                          <button key={i} onClick={() => setSelectedSlot(slot)}
                            className={`px-3 py-2 rounded-xl text-sm font-medium border transition-all flex items-center gap-1.5 ${selectedSlot === slot ? 'bg-primary-600 text-white border-primary-600' : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:border-primary-200 dark:hover:border-primary-700'}`}>
                            <FiClock size={12} /> {slot.startTime} – {slot.endTime}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="lg:col-span-2">
              <button onClick={handleBooking} disabled={booking || !selectedSlot || !appointmentDate}
                className="btn-primary w-full sm:w-auto px-10 py-3 text-base flex items-center gap-2">
                {booking ? 'Booking...' : <><FiCalendar /> Confirm Slot & Proceed to Payment</>}
              </button>

              {/* AI Alternative Doctors Panel */}
              {showAlternatives && (
                <AlternativeDoctors
                  originalDoctorId={doctorId}
                  specialization={doctor?.specialization}
                  symptoms={symptoms}
                  day={selectedDay}
                  onSelect={(altDoc) => {
                    toast.success(`Redirecting to book Dr. ${altDoc.userId?.name || altDoc.name}`);
                    setTimeout(() => navigate(`/book/${altDoc._id}`), 500);
                  }}
                />
              )}
            </div>
          </div>
        )}

        {/* Step 2: Payment */}
        {step === 2 && createdAppt && (
          <div className="card max-w-md animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center"><FiCreditCard className="text-primary-600 dark:text-primary-400" size={20} /></div>
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white">Complete Payment</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Secure payment via Razorpay</p>
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-2xl p-4 mb-6 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Doctor</span><span className="font-medium text-slate-800 dark:text-white">Dr. {doctor.name}</span></div>
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Type</span><span className="font-medium capitalize text-slate-800 dark:text-white">{createdAppt.type}</span></div>
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Date</span><span className="font-medium text-slate-800 dark:text-white">{new Date(createdAppt.appointmentDate).toLocaleDateString('en-IN')}</span></div>
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Time</span><span className="font-medium text-slate-800 dark:text-white">{createdAppt.slot?.startTime}</span></div>
              <div className="border-t border-slate-200 dark:border-slate-600 pt-2 mt-2 flex justify-between font-bold text-base">
                <span className="text-slate-800 dark:text-white">Total</span><span className="text-primary-700 dark:text-primary-400">₹{createdAppt.consultationFee}</span>
              </div>
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 mb-4 bg-blue-50 dark:bg-blue-900/15 p-3 rounded-xl border border-blue-100 dark:border-blue-800/50 flex items-start gap-2">
              <FiShield className="text-blue-500 dark:text-blue-400 flex-shrink-0 mt-0.5" size={14} />
              <span>Payment is 100% secure. Mock mode active — no real charge will be made.</span>
            </div>
            <button onClick={handlePayment} className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2">
              <FiCreditCard /> Pay ₹{doctor.consultationFee}
            </button>
          </div>
        )}

        {/* Step 3: Confirmed */}
        {step === 3 && (
          <div className="card max-w-md text-center py-12 animate-fade-in">
            <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-3xl mx-auto mb-5 flex items-center justify-center">
              <FiCheck className="text-emerald-600 dark:text-emerald-400" size={32} />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">Appointment Confirmed!</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">Your appointment with Dr. {doctor.name} has been confirmed.</p>
            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-2xl p-4 mb-6 text-sm text-left space-y-2">
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Date</span><span className="font-medium text-slate-800 dark:text-white">{createdAppt && new Date(createdAppt.appointmentDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span></div>
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Time</span><span className="font-medium text-slate-800 dark:text-white">{createdAppt?.slot?.startTime}</span></div>
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Type</span><span className="font-medium capitalize text-slate-800 dark:text-white">{createdAppt?.type}</span></div>
            </div>
            <button onClick={() => navigate('/patient/dashboard')} className="btn-primary w-full flex items-center justify-center gap-2">
              Go to Dashboard <FiArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookAppointment;
