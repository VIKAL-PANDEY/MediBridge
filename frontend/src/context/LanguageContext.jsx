import { createContext, useContext, useState } from 'react';
import en from '../i18n/en.json';
import hi from '../i18n/hi.json';

const LanguageContext = createContext(null);

// Feature 5: Multi-Language Engine (10 locales)
const supportedLanguages = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिंदी' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'zh', name: '中文' },
  { code: 'ar', name: 'العربية' },
  { code: 'ja', name: '日本語' },
  { code: 'ru', name: 'Русский' },
  { code: 'pt', name: 'Português' },
];

const translations = { en, hi };

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(localStorage.getItem('mb_lang') || 'en');

  const switchLanguage = (newLang) => {
    setLang(newLang);
    localStorage.setItem('mb_lang', newLang);
  };

  const t = (key) => {
    const keys = key.split('.');
    
    // Attempt to get translation for selected language, fallback to english
    let value = translations[lang] || translations['en'];
    
    for (const k of keys) {
      if (!value) break;
      value = value[k];
    }
    
    // If key not found in selected language, strictly fallback to English dictionary
    if (!value && lang !== 'en') {
      let enValue = translations['en'];
      for (const k of keys) {
        if (!enValue) break;
        enValue = enValue[k];
      }
      return enValue || key;
    }
    
    return value || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, supportedLanguages, switchLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
};

export default LanguageContext;
