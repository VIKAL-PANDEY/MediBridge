import { createContext, useContext, useState, useEffect } from 'react';

const AppSettingsContext = createContext(null);

export const AppSettingsProvider = ({ children }) => {
  const [lowBandwidth, setLowBandwidth] = useState(() => localStorage.getItem('mb_lowbw') === 'true');
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('mb_dark') === 'true');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const toggleLowBandwidth = () => {
    const next = !lowBandwidth;
    setLowBandwidth(next);
    localStorage.setItem('mb_lowbw', next);
  };

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem('mb_dark', next);
  };

  return (
    <AppSettingsContext.Provider value={{ lowBandwidth, darkMode, toggleLowBandwidth, toggleDarkMode }}>
      {children}
    </AppSettingsContext.Provider>
  );
};

export const useAppSettings = () => {
  const ctx = useContext(AppSettingsContext);
  if (!ctx) throw new Error('useAppSettings must be used within AppSettingsProvider');
  return ctx;
};

export default AppSettingsContext;
