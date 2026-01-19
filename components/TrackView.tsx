
import React, { useState } from 'react';
import { StudyUnit, User, StudyModule } from '../types';
import { LANGUAGES, DAILY_GOALS } from '../constants';

interface TrackViewProps {
  user: User;
  units: StudyUnit[];
  onSelectModule: (module: StudyModule) => void;
  onToggleTheme: () => void;
}

const TrackView: React.FC<TrackViewProps> = ({ user, units, onSelectModule, onToggleTheme }) => {
  const t = LANGUAGES[user.language];
  const [showSyllabus, setShowSyllabus] = useState(false);
  const isDark = user.theme === 'dark';

  const today = new Date();
  const restDayIndex = user.restDay ?? 0;
  const isRestDay = today.getDay() === restDayIndex;
  
  const todayStr = today.toISOString().split('T')[0];
  const hasStudiedToday = user.lastStudyDate === todayStr;

  // Countdown logic
  let daysLeft = 0;
  let idealPace = 0;
  if (user.examDate) {
    const examDate = new Date(user.examDate);
    const diffTime = examDate.getTime() - today.getTime();
    daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    // Calculate total modules left
    const totalModules = units.reduce((acc, unit) => acc + unit.modules.length, 0);
    const completedModules = units.reduce((acc, unit) => acc + unit.modules.filter(m => m.completed).length, 0);
    const remainingModules = totalModules - completedModules;
    
    if (daysLeft > 0) {
      idealPace = Math.ceil(remainingModules / daysLeft);
    }
  }

  if (showSyllabus) {
    return (
      <div className={`p-4 animate-in fade-in duration-500 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
        <div className="flex items-center justify-between mb-8">
           <h2 className="text-3xl font-black">{t.syllabus}</h2>
           <button onClick={() => setShowSyllabus(false)} className={`px-6 py-2 rounded-xl font-black text-sm border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>← Back</button>
        </div>
        <div className="space-y-6">
          {units.map((unit, idx) => (
            <div key={unit.id} className={`p-8 rounded-[40px] border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} shadow-sm`}>
              <div className="flex items-center gap-4 mb-6">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-white text-xl ${unit.color}`}>{idx + 1}</div>
                <div>
                  <h3 className="font-black text-xl">{unit.title}</h3>
                  <p className="text-xs opacity-50 font-bold uppercase tracking-widest">{unit.description}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {unit.modules.map(mod => (
                  <div key={mod.id} className={`p-5 rounded-3xl flex items-center justify-between border ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="flex items-center gap-4">
                       <span className="text-2xl">{mod.type === 'lesson' ? '📖' : '⚡'}</span>
                       <div>
                         <p className="font-black text-sm">{mod.title}</p>
                         <p className="text-[10px] opacity-40 font-black uppercase">{mod.subject}</p>
                       </div>
                    </div>
                    {mod.completed ? <span className="text-emerald-500 font-black">DONE</span> : mod.locked ? <span className="opacity-20">🔒</span> : <span className="text-blue-500 font-black animate-pulse">START</span>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      {/* Notifications Bar */}
      {!isRestDay && !hasStudiedToday && (
        <div className="w-full mb-6 p-4 bg-rose-500 text-white rounded-2xl font-black flex items-center justify-between animate-pulse">
          <span className="flex items-center gap-2">⚠️ {t.motivationNeeded}</span>
          <button onClick={() => window.scrollTo({ top: 500, behavior: 'smooth' })} className="bg-white text-rose-500 px-4 py-1 rounded-full text-xs">GO!</button>
        </div>
      )}

      {isRestDay && (
        <div className="w-full mb-6 p-4 bg-emerald-500 text-white rounded-2xl font-black flex items-center gap-2">
          <span>☕ {t.restDayMessage}</span>
        </div>
      )}

      {/* Header Info */}
      <div className="w-full mb-10 space-y-4">
        <div className={`p-8 rounded-[40px] border shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <div>
            <h2 className={`text-3xl font-black tracking-tighter ${isDark ? 'text-white' : 'text-slate-900'}`}>{t.welcome} {user.name.split(' ')[0]}</h2>
            {user.examDate && (
              <p className="text-blue-500 font-black flex items-center gap-2 mt-1">
                📅 {daysLeft} {t.daysLeft} (TOLC {user.selectedTolc})
              </p>
            )}
            {idealPace > 0 && (
              <p className="text-slate-500 text-xs font-bold mt-1 uppercase tracking-widest">
                🚀 {t.idealPace}: <span className="text-emerald-500">{idealPace} mods</span>
              </p>
            )}
          </div>
          <div className="flex gap-4">
            <button onClick={onToggleTheme} className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all ${isDark ? 'bg-slate-800 border-slate-700 text-yellow-400' : 'bg-slate-50 border-slate-200 text-slate-500'}`}>
              {isDark ? '☀️' : '🌙'}
            </button>
            <div className={`text-center px-6 py-2 rounded-2xl border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-orange-50 border-orange-100'}`}>
              <p className="text-xl font-black text-orange-500">🔥 {user.streak}</p>
            </div>
          </div>
        </div>

        {/* Simulado Section */}
        <div className={`p-8 rounded-[40px] border shadow-xl relative overflow-hidden group ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-blue-600 border-blue-700 text-white'}`}>
           <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl" />
           <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
             <div>
               <h3 className="text-2xl font-black mb-2 flex items-center gap-2">🏆 {t.simulado}</h3>
               <p className={`text-sm font-bold opacity-80 ${isDark ? 'text-slate-400' : 'text-blue-100'}`}>{t.simuladoDesc}</p>
             </div>
             <button 
               onClick={() => onSelectModule({ id: 'mock-full', title: t.simulado, subject: 'Full', type: 'simulado', difficulty: 25, completed: false, locked: false, description: '' })}
               className={`px-10 py-4 rounded-3xl font-black text-lg transition-all hover:scale-105 active:scale-95 shadow-xl ${isDark ? 'bg-emerald-500 text-white' : 'bg-white text-blue-600'}`}
             >
               {t.diagnosticStart}
             </button>
           </div>
        </div>

        {/* Daily Goals & Mastery */}
        <div className={`p-8 rounded-[40px] border shadow-sm ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <div className="flex justify-between items-center mb-6">
            <h3 className={`font-black flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>🎯 {t.dailyGoals}</h3>
            <button onClick={() => setShowSyllabus(true)} className="text-xs font-black text-blue-500 uppercase tracking-widest hover:underline">{t.syllabus}</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DAILY_GOALS.map(goal => (
              <div key={goal.id} className="space-y-2">
                <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  <span>{goal.icon} {(t as any)[goal.key]}</span>
                  <span>{goal.current}/{goal.target}</span>
                </div>
                <div className={`h-3 w-full rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100 shadow-inner'}`}>
                  <div className="h-full bg-emerald-500 shadow-lg shadow-emerald-500/20" style={{ width: `${(goal.current / goal.target) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Track Progress Map */}
      <div className="w-full max-w-md pb-20">
        {units.map((unit, uIdx) => (
          <div key={unit.id} className="mb-24">
            <div className={`${unit.color} p-8 rounded-[45px] text-white shadow-2xl mb-16 relative overflow-hidden`}>
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10" />
               <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-70 mb-2">Section {uIdx + 1}</p>
               <h3 className="text-2xl font-black">{unit.title}</h3>
            </div>
            <div className="flex flex-col items-center space-y-20 relative">
              {unit.modules.map((mod, mIdx) => (
                <div key={mod.id} className="relative z-10" style={{ transform: `translateX(${Math.sin(mIdx * 1.5) * 50}px)` }}>
                  <button
                    onClick={() => !mod.locked && onSelectModule(mod)}
                    className={`
                      w-24 h-24 rounded-[30px] flex items-center justify-center text-4xl shadow-xl transition-all relative border-b-8 active:border-b-0 active:translate-y-2
                      ${mod.completed ? 'bg-emerald-500 text-white border-emerald-700 shadow-emerald-500/20' : 
                        mod.locked ? (isDark ? 'bg-slate-800 text-slate-600 border-slate-900' : 'bg-slate-200 text-slate-400 border-slate-300') : 
                        'bg-blue-500 text-white animate-bounce border-blue-700 shadow-blue-500/20'}
                    `}
                  >
                    {mod.type === 'lesson' ? '📖' : '⚡'}
                    {mod.completed && <div className="absolute -top-2 -right-2 bg-yellow-400 rounded-full p-1.5 border-4 border-white shadow-md text-[10px]">✅</div>}
                  </button>
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 text-center">
                    <p className={`text-xs font-black uppercase tracking-widest ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{mod.title}</p>
                    {mod.source === 'previous_exam' && <span className="text-[8px] font-black bg-yellow-400 text-black px-2 py-0.5 rounded-full">{t.previousExamTag}</span>}
                  </div>
                  {(mIdx < unit.modules.length - 1 || uIdx < units.length - 1) && (
                    <div className={`absolute top-24 left-1/2 -translate-x-1/2 w-4 h-20 -z-10 ${mod.completed ? 'bg-emerald-500/20' : (isDark ? 'bg-slate-800' : 'bg-slate-100')}`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrackView;
