import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiHome, FiFileText, FiActivity, FiUser,
  FiUsers, FiZap, FiDollarSign, FiClock, FiMessageSquare
} from 'react-icons/fi';

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();

  const patientLinks = [
    { to: '/patient/dashboard', label: 'Overview', icon: <FiHome size={16} /> },
    { to: '/doctors', label: 'Find Doctors', icon: <FiActivity size={16} /> },
    { to: '/patient/ai-checker', label: 'AI Checker', icon: <FiZap size={16} /> },
    { to: '/patient/medicines', label: 'Medicine Finder', icon: <span style={{ fontSize: '15px' }}>💊</span> },
    { to: '/patient/pharmacies', label: 'Nearby Pharmacies', icon: <span style={{ fontSize: '15px' }}>🏪</span> },
    { to: '/patient/records', label: 'Health Records', icon: <FiFileText size={16} /> },
    { to: '/patient/family', label: 'Family Profiles', icon: <FiUsers size={16} /> },
    { to: '/chat', label: 'Messages', icon: <FiMessageSquare size={16} /> },
    { to: '/patient/profile', label: 'My Profile', icon: <FiUser size={16} /> },
  ];

  const doctorLinks = [
    { to: '/doctor/dashboard', label: 'Overview', icon: <FiHome size={16} /> },
    { to: '/doctor/availability', label: 'Availability', icon: <FiClock size={16} /> },
    { to: '/doctor/earnings', label: 'Earnings', icon: <FiDollarSign size={16} /> },
    { to: '/chat', label: 'Messages', icon: <FiMessageSquare size={16} /> },
    { to: '/doctor/profile', label: 'My Profile', icon: <FiUser size={16} /> },
  ];

  const links = user?.role === 'doctor' ? doctorLinks : patientLinks;

  return (
    <aside className="hidden lg:flex flex-col w-56 min-h-[calc(100vh-64px)] bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-4 sticky top-16">
      <div className="flex flex-col gap-1 mt-2">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`sidebar-link ${location.pathname === link.to ? 'active' : ''}`}
          >
            {link.icon}
            <span>{link.label}</span>
          </Link>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
