
import React from 'react';
import { User } from '../types';
import { LANGUAGES } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, activeTab, setActiveTab, onLogout }) => {
  const t = (LANGUAGES[user.language] as any);

  const navItems = [
    { id: 'track', label: t.track, icon: '🛤️' },
    { id: 'stats', label: t.stats, icon: '📊' },
    { id: 'plan', label: t.plan, icon: '📅' },
    { id: 'tools', label: t.tools, icon: '🤖' },
    { id: 'friends', label: t.friends, icon: '👥' },
    { id: 'settings', label: t.settings, icon: '⚙️' },
  ];

  const isDark = user.theme === 'dark';

  return (
    <div className={`min-h-screen flex flex-col md:flex-row transition-colors duration-300 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <header className={`md:hidden flex items-center justify-between p-4 border-b sticky top-0 z-50 ${isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center text-white font-bold">T</div>
          <span className="font-bold">TOLC Master</span>
        </div>
        <img src={user.avatar} className="w-8 h-8 rounded-full border-2 border-red-600" alt="Avatar" />
      </header>

      <aside className={`hidden md:flex flex-col w-64 border-r h-screen sticky top-0 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-white text-xl font-bold">T</div>
            <span className={`font-bold text-xl tracking-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>TOLC Master</span>
          </div>
          <div className={`flex items-center gap-3 p-2 rounded-xl ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
            <img src={user.avatar} className="w-10 h-10 rounded-full border-2 border-white shadow-sm" alt="Avatar" />
            <div className="overflow-hidden">
              <p className={`text-sm font-semibold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>{user.name}</p>
              <p className="text-xs text-slate-500 font-medium">{user.selectedTolc}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id
                  ? (isDark ? 'bg-red-600/20 text-red-500 font-bold border border-red-600/30' : 'bg-red-50 text-red-600 font-bold border border-red-100')
                  : (isDark ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-50')
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-500 font-semibold hover:bg-red-500/10 rounded-xl transition-all"
          >
            🚪 {t.exit}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto pb-24 md:pb-0">
        <div className="max-w-4xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>

      <nav className={`md:hidden fixed bottom-0 left-0 right-0 border-t flex justify-around p-2 z-50 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center p-2 rounded-lg ${
              activeTab === item.id ? 'text-red-600' : (isDark ? 'text-slate-500' : 'text-slate-400')
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-[10px] font-bold uppercase mt-1">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
