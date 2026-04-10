import DashboardLayout from '../../components/DashboardLayout';
import { useParams, useNavigate } from 'react-router-dom';
import { useState, useRef } from 'react';
import { FiMic, FiMicOff, FiVideo, FiVideoOff, FiPhoneOff, FiMessageSquare, FiMonitor } from 'react-icons/fi';

const VideoCallPage = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenShare, setScreenShare] = useState(false);
  const [callStarted, setCallStarted] = useState(false);
  const [callEnded, setCallEnded] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef(null);

  const startCall = () => {
    setCallStarted(true);
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
  };

  const endCall = () => {
    clearInterval(timerRef.current);
    setCallEnded(true);
  };

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  if (callEnded) {
    return (
      <DashboardLayout>
        <div className="max-w-md mx-auto text-center py-16">
          <div className="text-6xl mb-4">📞</div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Call Ended</h2>
          <p className="text-slate-500 mb-1">Duration: {formatTime(elapsed)}</p>
          <p className="text-slate-400 text-sm mb-8">Thank you for using MediBridge Video Consultation</p>
          <button onClick={() => navigate(-1)} className="btn-primary w-full">Return to Dashboard</button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {!callStarted ? (
          // Pre-call lobby
          <div className="card text-center py-14 max-w-md mx-auto">
            <div className="text-6xl mb-4">🎥</div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Video Consultation</h2>
            <p className="text-slate-500 text-sm mb-1">Appointment ID: {appointmentId || 'N/A'}</p>
            <p className="text-xs text-slate-400 mb-8">WebRTC-powered HD video call</p>
            <div className="flex gap-3 justify-center mb-8">
              <button onClick={() => setMicOn(!micOn)}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${micOn ? 'bg-slate-100 text-slate-700' : 'bg-red-100 text-red-600'}`}>
                {micOn ? <FiMic /> : <FiMicOff />}
              </button>
              <button onClick={() => setCamOn(!camOn)}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${camOn ? 'bg-slate-100 text-slate-700' : 'bg-red-100 text-red-600'}`}>
                {camOn ? <FiVideo /> : <FiVideoOff />}
              </button>
            </div>
            <div className="text-xs text-slate-400 mb-6">
              <div>{micOn ? '🎙️ Microphone on' : '🔇 Microphone off'}</div>
              <div>{camOn ? '📹 Camera on' : '📵 Camera off'}</div>
            </div>
            <button onClick={startCall} className="btn-primary w-full py-3 text-base">
              Join Call
            </button>
          </div>
        ) : (
          // Active call
          <div className="space-y-4">
            {/* Timer */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-3 w-3 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
                </span>
                <span className="text-sm font-mono font-semibold text-slate-700">{formatTime(elapsed)}</span>
              </div>
              <span className="badge bg-emerald-100 text-emerald-700">● Live</span>
            </div>

            {/* Video grid */}
            <div className="grid grid-cols-2 gap-3 h-80">
              {/* Remote video */}
              <div className="relative bg-slate-800 rounded-2xl overflow-hidden flex items-center justify-center col-span-2 md:col-span-1 row-span-2">
                <div className="text-center text-white">
                  <div className="text-6xl mb-3">👨‍⚕️</div>
                  <div className="text-sm font-medium">Doctor</div>
                  <div className="text-xs text-slate-400 mt-1">HD Quality</div>
                </div>
                <div className="absolute bottom-3 left-3 text-xs bg-black/60 text-white px-2 py-1 rounded-full">Doctor</div>
              </div>
              {/* Local video */}
              <div className="relative bg-slate-700 rounded-2xl overflow-hidden flex items-center justify-center">
                <div className="text-center text-white">
                  {camOn ? (
                    <>
                      <div className="text-4xl mb-2">🙂</div>
                      <div className="text-xs text-slate-300">You</div>
                    </>
                  ) : (
                    <div className="text-slate-400 text-sm">Camera Off</div>
                  )}
                </div>
                <div className="absolute bottom-2 left-2 text-xs bg-black/60 text-white px-2 py-1 rounded-full">You</div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4 pt-2">
              <button onClick={() => setMicOn(!micOn)}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${micOn ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' : 'bg-red-500 text-white'}`}>
                {micOn ? <FiMic /> : <FiMicOff />}
              </button>
              <button onClick={() => setCamOn(!camOn)}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${camOn ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' : 'bg-red-500 text-white'}`}>
                {camOn ? <FiVideo /> : <FiVideoOff />}
              </button>
              <button onClick={() => setScreenShare(!screenShare)}
                title="Screen share"
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${screenShare ? 'bg-primary-500 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}>
                <FiMonitor />
              </button>
              <button className="w-12 h-12 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center">
                <FiMessageSquare />
              </button>
              <button onClick={endCall}
                className="w-14 h-14 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-200 transition-all hover:scale-105">
                <FiPhoneOff size={20} />
              </button>
            </div>

            {/* WebRTC placeholder note */}
            <div className="text-center text-xs text-slate-400">
              🔒 End-to-end encrypted • WebRTC-ready placeholder UI
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default VideoCallPage;
