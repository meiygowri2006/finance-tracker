import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Sun, Moon, Monitor, ArrowLeft } from 'lucide-react';
import WelcomeFlow from './components/WelcomeFlow';
import Dashboard from './components/Dashboard';

function App() {
  const [appState, setAppState] = useState('welcome'); // 'welcome', 'loading', 'dashboard'
  const [rawData, setRawData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const cycleTheme = () => {
    if (theme === 'dark') setTheme('light');
    else if (theme === 'light') setTheme('system');
    else setTheme('dark');
  };

  const renderThemeIcon = () => {
    if (theme === 'dark') return <Moon size={20} />;
    if (theme === 'light') return <Sun size={20} />;
    return <Monitor size={20} />;
  };

  const handleStart = async (file, format) => {
    setAppState('loading');
    
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post("https://finance-tracker-api-0n69.onrender.com/upload", formData);
      setRawData(response.data.raw_data);
      setMonthlyData(response.data.monthly_data);
      setAppState('dashboard');
    } catch (error) {
      alert("Error uploading file. Check terminal for details.");
      setAppState('welcome');
    }
  };

  return (
    <div className="min-h-screen relative w-full text-textMain overflow-x-hidden pt-8 px-4 sm:px-8 transition-colors duration-300">
      {/* Dynamic Background */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-[-1]">
        <div className="absolute top-[20%] left-[10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[10%] right-[10%] w-[600px] h-[600px] bg-secondary/15 rounded-full blur-[150px]"></div>
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Navigation / Header */}
        <header className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-3">
            {appState === 'dashboard' && (
              <button 
                onClick={() => setAppState('welcome')}
                className="p-2 -ml-2 rounded-lg text-textMuted hover:text-textMain hover:bg-black/5 dark:hover:bg-white/5 transition-all"
                title="Go Back"
              >
                <ArrowLeft size={20} />
              </button>
            )}
            <div className="w-4 h-4 rounded-full bg-primary animate-pulse"></div>
            <span className="font-bold text-xl tracking-tight text-textMain">Finance Tracker</span>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={cycleTheme}
              className="p-2 rounded-lg bg-surface border border-gray-300 dark:border-white/5 text-textMuted hover:text-textMain transition-colors"
              title={`Switch Theme (Current: ${theme})`}
            >
              {renderThemeIcon()}
            </button>
          </div>
        </header>

        {/* Dynamic Content Views */}
        <main>
          {appState === 'welcome' && <WelcomeFlow onStart={handleStart} />}
          
          {appState === 'loading' && (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-6 animate-pulse-slow">
              <div className="w-16 h-16 border-4 border-white/10 border-t-primary rounded-full animate-spin"></div>
              <p className="text-xl text-gray-400 font-medium">Processing Financial Data...</p>
            </div>
          )}
          
          {appState === 'dashboard' && (
            <Dashboard rawData={rawData} monthlyData={monthlyData} onBack={() => setAppState('welcome')} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;