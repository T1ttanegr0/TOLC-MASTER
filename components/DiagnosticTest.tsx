
import React, { useState } from 'react';
import { User, ProficiencyLevel } from '../types';
import { LANGUAGES } from '../constants';

interface DiagnosticProps {
  user: User;
  onComplete: (level: ProficiencyLevel) => void;
}

const DiagnosticTest: React.FC<DiagnosticProps> = ({ user, onComplete }) => {
  const t = LANGUAGES[user.language];
  const [step, setStep] = useState(-1);
  const [score, setScore] = useState(0);

  const questions = (t as any).diagnosticQuestions || [];

  const handleAnswer = (ans: string) => {
    if (ans === questions[step].a) setScore(score + 1);
    if (step === questions.length - 1) {
      setStep(questions.length);
    } else {
      setStep(step + 1);
    }
  };

  const getLevel = () => {
    if (score >= 4) return 'advanced';
    if (score >= 2) return 'intermediate';
    return 'beginner';
  };

  if (step === -1) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-[40px] p-10 shadow-2xl text-center">
          <div className="w-24 h-24 bg-blue-600 rounded-[30px] flex items-center justify-center text-white text-5xl mb-8 mx-auto shadow-xl shadow-blue-100 border-b-8 border-blue-800">📋</div>
          <h2 className="text-3xl font-black text-slate-800 mb-4">{t.diagnosticTitle}</h2>
          <p className="text-slate-500 mb-10 font-bold leading-relaxed">{t.diagnosticSub}</p>
          <button 
            onClick={() => setStep(0)}
            className="w-full py-5 bg-blue-600 text-white rounded-[25px] font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-100"
          >
            {t.diagnosticStart}
          </button>
        </div>
      </div>
    );
  }

  if (step >= questions.length) {
    const level = getLevel();
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-[40px] p-10 shadow-2xl text-center">
          <div className="text-7xl mb-8 animate-bounce">🏆</div>
          <h2 className="text-3xl font-black text-slate-800 mb-2">{t.results}</h2>
          <p className="text-slate-500 mb-8 font-bold">{t.levelDetermined}</p>
          <div className={`inline-block px-10 py-5 rounded-3xl font-black text-2xl mb-12 shadow-inner ${
            level === 'advanced' ? 'bg-purple-100 text-purple-700' :
            level === 'intermediate' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
          }`}>
            {(t as any)[level]}
          </div>
          <button 
            onClick={() => onComplete(level)}
            className="w-full py-5 bg-slate-900 text-white rounded-[25px] font-black hover:bg-slate-800 transition-all shadow-xl"
          >
            {t.continueToApp}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="w-full h-3 bg-slate-200 rounded-full mb-10 overflow-hidden shadow-inner">
          <div 
            className="h-full bg-blue-600 transition-all duration-700 ease-out rounded-full" 
            style={{ width: `${(step / questions.length) * 100}%` }} 
          />
        </div>
        <div className="bg-white rounded-[40px] p-10 shadow-2xl border border-white">
          <span className="text-[10px] font-black uppercase text-blue-500 mb-4 block tracking-widest">Question {step + 1} of {questions.length}</span>
          <h3 className="text-2xl font-black text-slate-800 mb-10 leading-tight">{questions[step].q}</h3>
          <div className="space-y-4">
            {questions[step].options.map((opt, i) => (
              <button 
                key={i} 
                onClick={() => handleAnswer(opt)}
                className="w-full p-6 rounded-3xl border-4 border-slate-50 bg-slate-50 hover:border-blue-500 hover:bg-blue-50 transition-all text-left font-black text-slate-700 text-lg shadow-sm"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiagnosticTest;
