
import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { User, Flashcard } from '../types';
import { LANGUAGES } from '../constants';
import FlashcardView from './FlashcardView';

const StatsView: React.FC<{ user: User }> = ({ user }) => {
  const t = (LANGUAGES[user.language] as any);
  const isDark = user.theme === 'dark';
  const [activeReview, setActiveReview] = useState(false);

  const performanceData = Object.entries(user.subjectMastery).map(([name, value]) => ({
    name, value, color: value > 70 ? '#10b981' : value > 40 ? '#f59e0b' : '#ef4444'
  }));

  if (activeReview) {
    return (
      <div className="animate-in fade-in duration-500">
        <button 
          onClick={() => setActiveReview(false)} 
          className="mb-8 font-black text-slate-400 hover:text-blue-500 transition-colors"
        >
          ← Back to Stats
        </button>
        <FlashcardView flashcards={user.flashcards} user={user} />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`p-8 rounded-[40px] border shadow-sm text-center ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Global Score</p>
          <p className="text-4xl font-black text-emerald-500 mt-2">{user.points}</p>
        </div>
        <div className={`p-8 rounded-[40px] border shadow-sm text-center ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Current Streak</p>
          <p className="text-4xl font-black text-orange-500 mt-2">{user.streak} {t.streak}</p>
        </div>
        <div className={`p-8 rounded-[40px] border shadow-sm text-center ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Mistakes Found</p>
          <p className="text-4xl font-black text-rose-500 mt-2">{user.missedQuestions.length}</p>
        </div>
      </div>

      {/* AI Flashcards Section */}
      <div className={`p-8 rounded-[40px] border shadow-xl overflow-hidden relative ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-gradient-to-br from-indigo-600 to-blue-700 text-white border-transparent'}`}>
         <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none" />
         <div className="relative z-10">
            <h3 className="text-2xl font-black mb-2 flex items-center gap-2">🃏 {t.flashcardsTitle}</h3>
            <p className={`text-sm font-bold mb-8 ${isDark ? 'text-slate-400' : 'text-blue-100'}`}>{t.flashcardsDesc}</p>
            
            {user.flashcards.length === 0 ? (
               <div className={`p-8 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center text-center ${isDark ? 'border-slate-800 text-slate-500' : 'border-white/20 text-blue-100'}`}>
                  <span className="text-4xl mb-4">💤</span>
                  <p className="font-bold max-w-xs">{t.flashcardsEmpty}</p>
               </div>
            ) : (
               <div className="flex items-center justify-between">
                  <div className="flex -space-x-3">
                     {user.flashcards.slice(0, 5).map(f => (
                        <div key={f.id} className="w-12 h-16 bg-white rounded-lg shadow-lg border-2 border-slate-200 flex items-center justify-center text-xs font-black text-slate-800 transform -rotate-6">
                           {f.subject[0]}
                        </div>
                     ))}
                     {user.flashcards.length > 5 && (
                        <div className="w-12 h-16 bg-slate-800 rounded-lg shadow-lg border-2 border-slate-700 flex items-center justify-center text-xs font-black text-white transform rotate-6">
                           +{user.flashcards.length - 5}
                        </div>
                     )}
                  </div>
                  <button 
                    onClick={() => setActiveReview(true)}
                    className={`px-8 py-4 rounded-3xl font-black text-lg shadow-2xl transition-all hover:scale-105 active:scale-95 ${isDark ? 'bg-emerald-500 text-white' : 'bg-white text-indigo-600'}`}
                  >
                    {t.reviewNow}
                  </button>
               </div>
            )}
         </div>
      </div>

      {/* Error Bank Section */}
      <div className={`p-8 rounded-[40px] border shadow-xl overflow-hidden ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
        <h3 className={`text-2xl font-black mb-8 flex items-center gap-3 ${isDark ? 'text-white' : 'text-slate-800'}`}>🛑 {t.errorBank}</h3>
        {user.missedQuestions.length === 0 ? (
          <div className="text-center py-10 opacity-40 font-bold">No critical errors registered yet. Keep studying!</div>
        ) : (
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {user.missedQuestions.map((q) => (
              <div key={q.id} className={`p-6 rounded-[30px] border-l-8 ${isDark ? 'bg-slate-800 border-rose-500/50' : 'bg-rose-50 border-rose-500'}`}>
                <div className="flex justify-between items-start mb-2">
                   <span className="text-[10px] font-black uppercase text-rose-500 tracking-widest">{q.subject}</span>
                   <span className="text-[10px] text-slate-400 font-bold">{new Date(q.timestamp).toLocaleDateString()}</span>
                </div>
                <p className={`font-black mb-4 leading-relaxed ${isDark ? 'text-white' : 'text-slate-800'}`}>{q.question}</p>
                <div className="flex gap-4 text-xs font-bold">
                  <span className="text-slate-400">Your Answer: <span className="text-rose-500">{q.yourAnswer}</span></span>
                  <span className="text-emerald-500">Correct: {q.correctAnswer}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Subject Mastery Charts */}
      <div className={`p-8 rounded-[40px] border shadow-sm ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
        <h3 className={`text-xl font-black mb-8 ${isDark ? 'text-white' : 'text-slate-800'}`}>Subject Mastery (%)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#1e293b' : '#e2e8f0'} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 900 }} />
              <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip cursor={{ fill: isDark ? '#1e293b' : '#f8fafc' }} contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                {performanceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default StatsView;
