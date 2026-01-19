
import React, { useState, useEffect } from 'react';
import { User, TolcType, StudyModule, Friend, ProficiencyLevel, StudyUnit, StudyPlan, AppLanguage, Theme, MissedQuestion, Flashcard } from './types';
import { TOLC_TYPES, getTolcSpecificTrack, LANGUAGES, MOCK_FRIENDS } from './constants';
import Layout from './components/Layout';
import TrackView from './components/TrackView';
import StatsView from './components/StatsView';
import AIToolbox from './components/AIToolbox';
import ChatSystem from './components/ChatSystem';
import LearningSession from './components/LearningSession';
import DiagnosticTest from './components/DiagnosticTest';
import StudyPlanView from './components/StudyPlanView';
import { generateFlashcardContent } from './services/geminiService';

const STORAGE_KEY = 'tolc_master_v7_final';

const App: React.FC = () => {
  const [appLanguage, setAppLanguage] = useState<AppLanguage | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<Theme>('light');
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('track');
  const [activeSession, setActiveSession] = useState<StudyModule | null>(null);
  const [activeChat, setActiveChat] = useState<Friend | null>(null);
  const [isLoginLoading, setIsLoginLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUser(parsed);
        setAppLanguage(parsed.language);
        setSelectedTheme(parsed.theme);
      } catch (e) { console.error(e); }
    }
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      if (user.theme === 'dark') document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
    }
  }, [user]);

  const handleGoogleLogin = () => {
    setIsLoginLoading(true);
    setTimeout(() => {
      const initial: TolcType = 'TOLC-I';
      const mock: User = {
        id: 'u1', name: 'Alexandre Pro', email: 'alex@pro.com', avatar: 'https://i.pravatar.cc/150?u=u1',
        points: 0, streak: 1, selectedTolc: initial, language: appLanguage || 'pt', theme: selectedTheme,
        subjectMastery: {},
        missedQuestions: [],
        flashcards: [],
        lastStudyDate: '',
        examDate: '',
        restDay: 0,
        tolcProgress: { [initial]: { units: getTolcSpecificTrack(initial), hasCompletedDiagnostic: false } } as any,
        studyPlan: { dailyMinutes: 45, goalMastery: 90, daysPerWeek: [1,2,3,4,5] }
      };
      setUser(mock);
      setIsLoginLoading(false);
    }, 1000);
  };

  const checkAndCreateFlashcards = async (currentUser: User) => {
    const subjectErrors: Record<string, number> = {};
    currentUser.missedQuestions.forEach(q => {
      subjectErrors[q.subject] = (subjectErrors[q.subject] || 0) + 1;
    });

    const newFlashcards: Flashcard[] = [...currentUser.flashcards];
    let changed = false;

    for (const [subject, count] of Object.entries(subjectErrors)) {
      if (count >= 3 && !newFlashcards.some(f => f.subject === subject)) {
        try {
          const content = await generateFlashcardContent(subject, currentUser.language);
          newFlashcards.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
            subject,
            front: content.front,
            back: content.back,
            isNew: true
          });
          changed = true;
        } catch (e) {
          console.error("Flashcard generation failed", e);
        }
      }
    }

    if (changed) {
      setUser({ ...currentUser, flashcards: newFlashcards });
    }
  };

  const handleModuleComplete = async (missedFromSession?: MissedQuestion[]) => {
    if (!user || !activeSession) return;
    const progress = { ...user.tolcProgress };
    const track = progress[user.selectedTolc];
    if (!track) return;

    let unlockedAny = false;
    track.units.forEach(u => u.modules.forEach(m => {
      if (m.id === activeSession.id) {
        m.completed = true;
        user.subjectMastery[m.subject] = Math.min(100, (user.subjectMastery[m.subject] || 0) + 10);
      }
      if (!m.completed && m.id !== activeSession.id && !unlockedAny) {
        m.locked = false;
        unlockedAny = true;
      }
    }));

    const finalMissed = missedFromSession ? [...user.missedQuestions, ...missedFromSession].slice(-50) : user.missedQuestions;
    const todayStr = new Date().toISOString().split('T')[0];

    const updatedUser = { 
      ...user, 
      tolcProgress: progress, 
      points: user.points + (activeSession.type === 'simulado' ? 500 : 100),
      missedQuestions: finalMissed,
      lastStudyDate: todayStr
    };
    
    setUser(updatedUser);
    setActiveSession(null);
    
    await checkAndCreateFlashcards(updatedUser);
  };

  const handleUpdatePlan = (plan: StudyPlan, examDate?: string, restDay?: number) => {
    if (!user) return;
    setUser({ ...user, studyPlan: plan, examDate, restDay });
  };

  if (!appLanguage && !user) return (
    <div className={`min-h-screen flex items-center justify-center p-6 ${selectedTheme === 'dark' ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className={`max-w-md w-full rounded-[40px] p-12 shadow-2xl text-center border transition-all ${selectedTheme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100'}`}>
        <h1 className="text-3xl font-black mb-8 tracking-tighter">Choose Your Vibe</h1>
        
        <div className="flex gap-4 mb-8">
          <button onClick={() => setSelectedTheme('light')} className={`flex-1 p-4 rounded-2xl border-4 font-black flex flex-col items-center gap-2 ${selectedTheme === 'light' ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-slate-100 opacity-50'}`}>
            <span>☀️</span> Light
          </button>
          <button onClick={() => setSelectedTheme('dark')} className={`flex-1 p-4 rounded-2xl border-4 font-black flex flex-col items-center gap-2 ${selectedTheme === 'dark' ? 'border-blue-500 bg-slate-800 text-blue-400' : 'border-slate-100 opacity-50'}`}>
            <span>🌙</span> Dark
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {(['pt', 'en', 'it', 'ru'] as AppLanguage[]).map(l => (
            <button key={l} onClick={() => setAppLanguage(l)} className={`py-5 rounded-3xl border-4 font-black uppercase transition-all text-xl ${selectedTheme === 'dark' ? 'border-slate-700 hover:border-blue-500' : 'border-slate-50 hover:border-blue-500'}`}>{l}</button>
          ))}
        </div>
      </div>
    </div>
  );

  if (!user) return (
    <div className={`min-h-screen flex items-center justify-center p-6 text-center ${selectedTheme === 'dark' ? 'bg-slate-950' : 'bg-slate-50'}`}>
       <div className={`max-w-md w-full rounded-[50px] p-16 shadow-2xl border ${selectedTheme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <div className="w-24 h-24 bg-red-600 rounded-[35px] mx-auto mb-10 flex items-center justify-center text-white text-5xl font-black shadow-xl border-b-8 border-red-800">T</div>
          <h1 className={`text-4xl font-black mb-10 tracking-tighter ${selectedTheme === 'dark' ? 'text-white' : 'text-slate-800'}`}>TOLC Master Pro</h1>
          <button onClick={handleGoogleLogin} className="w-full py-6 bg-slate-900 text-white rounded-3xl font-black hover:scale-105 active:scale-95 transition-all shadow-xl">Sign in with Google</button>
       </div>
    </div>
  );

  const currentData = user.tolcProgress[user.selectedTolc];
  if (!currentData.hasCompletedDiagnostic) return <DiagnosticTest user={user} onComplete={(l) => {
    const updated = { ...user.tolcProgress };
    updated[user.selectedTolc].hasCompletedDiagnostic = true;
    updated[user.selectedTolc].proficiencyLevel = l;
    setUser({ ...user, tolcProgress: updated });
  }} />;

  const t = (LANGUAGES[user.language] as any);

  return (
    <div className={user.theme === 'dark' ? 'dark' : ''}>
      <Layout user={user} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={() => setUser(null)}>
        {activeTab === 'track' && <TrackView user={user} units={currentData.units} onSelectModule={setActiveSession} onToggleTheme={() => setUser({...user, theme: user.theme==='light'?'dark':'light'})} />}
        {activeTab === 'stats' && <StatsView user={user} />}
        {activeTab === 'plan' && <StudyPlanView user={user} onSave={handleUpdatePlan} />}
        {activeTab === 'friends' && (
          <div className="space-y-6">
            <div className={`p-10 rounded-[45px] shadow-sm border ${user.theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100'}`}>
               <h2 className="text-3xl font-black mb-10 tracking-tighter">{t.rankingTitle}</h2>
               <div className="space-y-6">
                  {[...MOCK_FRIENDS, { id: 'user', name: user.name, avatar: user.avatar, points: user.points, streak: user.streak, status: 'online', lastStudied: 'Now' } as Friend]
                  .sort((a,b) => b.points - a.points)
                  .map((f, idx) => (
                    <div key={f.id} className={`flex items-center justify-between p-4 rounded-3xl border-2 ${f.id === 'user' ? 'border-emerald-500 bg-emerald-500/5' : 'border-transparent'}`}>
                      <div className="flex items-center gap-4">
                        <span className="font-black text-slate-400 w-6">#{idx + 1}</span>
                        <img src={f.avatar} className="w-12 h-12 rounded-full border-2 border-white shadow-md" alt="" />
                        <div>
                           <p className="font-black leading-none">{f.name}</p>
                           <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">🔥 {f.streak} {t.streak}</p>
                        </div>
                      </div>
                      <div className="text-right">
                         <p className="text-lg font-black text-emerald-500">{f.points}</p>
                         <p className="text-[9px] font-black uppercase text-slate-300">PTS</p>
                      </div>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        )}
        {activeTab === 'settings' && (
          <div className={`p-10 rounded-[45px] shadow-sm space-y-12 border ${user.theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100'}`}>
             <div>
               <h3 className="text-xl font-black mb-6 tracking-tighter">{t.chooseLanguage}</h3>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                 {(['pt', 'en', 'it', 'ru'] as AppLanguage[]).map(l => (
                   <button 
                     key={l} 
                     onClick={() => setUser({ ...user, language: l })} 
                     className={`py-4 rounded-2xl border-4 font-black transition-all ${user.language === l ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : (user.theme === 'dark' ? 'border-slate-800 bg-slate-800/50 text-slate-500' : 'border-slate-50 bg-slate-50 text-slate-400')}`}
                   >
                     {l.toUpperCase()}
                   </button>
                 ))}
               </div>

               <h3 className="text-xl font-black mb-6 tracking-tighter">{t.trackSelectionTitle}</h3>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                 {TOLC_TYPES.map(tk => (
                   <button key={tk.id} onClick={() => {
                     if (!user.tolcProgress[tk.id]) {
                        const updated = { ...user.tolcProgress, [tk.id]: { units: getTolcSpecificTrack(tk.id), hasCompletedDiagnostic: false } };
                        setUser({ ...user, selectedTolc: tk.id, tolcProgress: updated });
                     } else {
                        setUser({ ...user, selectedTolc: tk.id });
                     }
                   }} className={`p-4 rounded-3xl border-4 font-black transition-all ${user.selectedTolc === tk.id ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : (user.theme === 'dark' ? 'border-slate-800 bg-slate-800/50 text-slate-500' : 'border-slate-50 bg-slate-50 text-slate-400')}`}>
                     {tk.id}
                   </button>
                 ))}
               </div>
             </div>
             <div className="grid grid-cols-2 gap-8 pt-6 border-t border-slate-800">
                <button onClick={() => setUser({...user, theme: user.theme==='light'?'dark':'light'})} className="flex flex-col items-center gap-2">
                   <span className="text-3xl">{user.theme === 'dark' ? '☀️' : '🌙'}</span>
                   <span className="text-xs font-black uppercase">{user.theme === 'dark' ? t.lightMode : t.darkMode}</span>
                </button>
                <button onClick={() => { if(confirm(t.resetConfirm)) { localStorage.removeItem(STORAGE_KEY); window.location.reload(); } }} className="flex flex-col items-center gap-2 text-rose-500">
                   <span className="text-3xl">⚠️</span>
                   <span className="text-xs font-black uppercase">{t.clearData}</span>
                </button>
             </div>
          </div>
        )}
        {activeTab === 'tools' && <AIToolbox user={user} />}
      </Layout>
      {activeSession && <LearningSession user={user} module={activeSession} onComplete={handleModuleComplete} onClose={() => setActiveSession(null)} />}
    </div>
  );
};

export default App;
