
import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';

const ThemeToggle: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    // Check system preference on mount
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        setTheme('light');
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <button 
      onClick={toggleTheme}
      className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition-colors group"
    >
      <div className="relative w-10 h-6 rounded-full bg-white/10 border border-white/10 group-hover:border-white/20 transition-all flex items-center px-0.5 shadow-inner">
          <div className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-300 flex items-center justify-center ${theme === 'light' ? 'translate-x-5' : 'translate-x-0'}`}>
              {theme === 'light' ? <Sun size={10} className="text-amber-500" /> : <Moon size={10} className="text-blue-500" />}
          </div>
      </div>
      <span className="text-sm font-medium tracking-wide">Appearance</span>
    </button>
  );
};

export default ThemeToggle;
