import { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axiosInstance';
import { FiSend, FiMessageSquare } from 'react-icons/fi';
import { format } from 'date-fns';

// Mock messages for demo when Firebase is not configured
const generateMockMessages = (contactName) => [
  { id: 1, text: `Hello! I have a question about my prescription.`, sender: 'other', time: new Date(Date.now() - 3600000), name: contactName },
  { id: 2, text: `Of course! How can I help you?`, sender: 'me', time: new Date(Date.now() - 3500000) },
  { id: 3, text: `Can I take the medication with food?`, sender: 'other', time: new Date(Date.now() - 3400000), name: contactName },
  { id: 4, text: `Yes, it is best to take it after meals to reduce any stomach discomfort.`, sender: 'me', time: new Date(Date.now() - 3300000) },
];

const ChatPage = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Load recent appointments to build conversation list
    api.get('/appointments/get?status=confirmed&limit=10')
      .then((r) => {
        const appts = r.data.appointments || [];
        const contacts = appts.map((a) => ({
          id: user.role === 'patient' ? a.doctor?._id : a.patient?._id,
          name: user.role === 'patient' ? a.doctor?.name : a.patient?.name,
          specialty: a.doctorProfile?.specialization,
          appointmentId: a._id,
          lastSeen: new Date(a.appointmentDate),
        }));
        // Deduplicate by id
        const seen = new Set();
        const unique = contacts.filter((c) => { if (seen.has(c.id)) return false; seen.add(c.id); return true; });
        setConversations(unique);
        if (unique.length > 0) setActiveContact(unique[0]);
      })
      .catch(() => setConversations([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (activeContact) {
      setMessages(generateMockMessages(activeContact.name));
    }
  }, [activeContact]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const newMsg = { id: Date.now(), text: input.trim(), sender: 'me', time: new Date() };
    setMessages((prev) => [...prev, newMsg]);
    setInput('');
    // Simulate reply after 1.5 s
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: 'Thank you for your message! I will respond shortly.',
          sender: 'other',
          time: new Date(),
          name: activeContact?.name,
        },
      ]);
    }, 1500);
  };

  return (
    <DashboardLayout title="Messages" subtitle="Chat with your doctors or patients">
      <div className="flex h-[calc(100vh-220px)] min-h-[500px] card p-0 overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 border-r border-slate-100 dark:border-slate-700 flex-shrink-0 hidden md:flex flex-col">
          <div className="p-4 border-b border-slate-100 dark:border-slate-700">
            <h3 className="font-semibold text-slate-800 dark:text-white text-sm">Conversations</h3>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            {loading ? (
              <div className="p-4 text-slate-400 text-sm">Loading...</div>
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center">
                <FiMessageSquare size={32} className="text-slate-200 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-400">No conversations yet.<br />Book an appointment first.</p>
              </div>
            ) : (
              conversations.map((contact) => (
                <button
                  key={contact.id}
                  onClick={() => setActiveContact(contact)}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all border-b border-slate-50 dark:border-slate-700 text-left ${activeContact?.id === contact.id ? 'bg-primary-50 dark:bg-primary-900/30' : ''}`}
                >
                  <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/50 rounded-full flex items-center justify-center font-bold text-primary-700 dark:text-primary-300 text-sm flex-shrink-0">
                    {contact.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-800 dark:text-white truncate">{contact.name}</div>
                    {contact.specialty && <div className="text-xs text-slate-400 truncate">{contact.specialty}</div>}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {activeContact ? (
            <>
              {/* Header */}
              <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-700 flex items-center gap-3 bg-white dark:bg-slate-800">
                <div className="w-9 h-9 bg-primary-100 dark:bg-primary-900/50 rounded-full flex items-center justify-center font-bold text-primary-700 dark:text-primary-300 text-sm">
                  {activeContact.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-slate-800 dark:text-white text-sm">{activeContact.name}</div>
                  {activeContact.specialty && <div className="text-xs text-slate-400">{activeContact.specialty}</div>}
                </div>
                <div className="ml-auto">
                  <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full" /> Online
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3 scrollbar-thin bg-slate-50 dark:bg-slate-900/50">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md ${msg.sender === 'me' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                      <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        msg.sender === 'me'
                          ? 'bg-primary-600 text-white rounded-br-sm'
                          : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-sm shadow-sm'
                      }`}>
                        {msg.text}
                      </div>
                      <div className="text-[10px] text-slate-400 px-1">
                        {format(new Date(msg.time), 'h:mm a')}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={sendMessage} className="p-4 border-t border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 flex gap-3">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="input flex-1"
                  placeholder="Type a message..."
                />
                <button type="submit" disabled={!input.trim()} className="btn-primary px-4 py-2.5 flex items-center gap-2 disabled:opacity-50">
                  <FiSend size={16} />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="text-6xl mb-4">💬</div>
              <div className="text-slate-600 dark:text-slate-300 font-medium">Select a conversation</div>
              <div className="text-slate-400 text-sm mt-1">Choose from the list on the left</div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ChatPage;
