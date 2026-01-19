
import React, { useState } from 'react';
import { Flashcard, User } from '../types';
import { LANGUAGES } from '../constants';

interface FlashcardViewProps {
  flashcards: Flashcard[];
  user: User;
}

const FlashcardView: React.FC<FlashcardViewProps> = ({ flashcards, user }) => {
  const t = (LANGUAGES[user.language] as any);
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const isDark = user.theme === 'dark';

  if (!flashcards.length) return null;

  const current = flashcards[index];

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setIndex((index + 1) % flashcards.length);
    }, 200);
  };

  return (
    <div className="flex flex-col items-center gap-10 py-10">
      <div className="text-center">
        <h2 className={`text-3xl font-black mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>{t.flashcardsTitle}</h2>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">
          Card {index + 1} of {flashcards.length} • {current.subject}
        </p>
      </div>

      {/* Card Container */}
      <div 
        className="relative w-full max-w-md aspect-[3/4] cursor-pointer group perspective-1000"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className={`relative w-full h-full duration-700 preserve-3d transition-transform ${isFlipped ? 'rotate-y-180' : ''}`}>
          
          {/* Front */}
          <div className={`absolute inset-0 backface-hidden rounded-[50px] shadow-2xl p-12 flex flex-col items-center justify-center text-center border-b-8 transition-colors ${
            isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
          }`}>
             <div className="absolute top-10 left-10 font-black text-blue-500 opacity-20 uppercase tracking-widest text-sm">{t.cardFront}</div>
             <span className="text-6xl mb-8">❓</span>
             <p className="text-2xl font-black leading-tight">
               {current.front}
             </p>
             <div className="mt-12 text-slate-400 font-bold text-xs uppercase tracking-widest animate-pulse">
               {t.flip} ↻
             </div>
          </div>

          {/* Back */}
          <div className={`absolute inset-0 backface-hidden rotate-y-180 rounded-[50px] shadow-2xl p-12 flex flex-col items-center justify-center text-center border-b-8 transition-colors ${
            isDark ? 'bg-emerald-950 border-emerald-900 text-emerald-100' : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}>
             <div className="absolute top-10 left-10 font-black text-emerald-500 opacity-30 uppercase tracking-widest text-sm">{t.cardBack}</div>
             <span className="text-6xl mb-8">💡</span>
             <div className="text-xl font-bold leading-relaxed whitespace-pre-wrap">
               {current.back}
             </div>
          </div>

        </div>
      </div>

      <div className="flex gap-4 w-full max-w-md">
        <button 
          onClick={() => setIsFlipped(!isFlipped)}
          className={`flex-1 py-5 rounded-[25px] font-black shadow-xl transition-all active:scale-95 ${
            isDark ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600'
          }`}
        >
          {t.flip}
        </button>
        <button 
          onClick={handleNext}
          className="flex-1 py-5 bg-blue-600 text-white rounded-[25px] font-black shadow-xl hover:bg-blue-700 transition-all active:scale-95"
        >
          {t.nextCard} →
        </button>
      </div>

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
};

export default FlashcardView;
