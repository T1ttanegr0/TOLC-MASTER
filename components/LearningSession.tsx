
import React, { useState, useEffect } from 'react';
import { User, StudyModule, MissedQuestion } from '../types';
import { getExplanation } from '../services/geminiService'; 
import { LANGUAGES as T } from '../constants';

interface SessionProps {
  user: User;
  module: StudyModule;
  onComplete: (missed?: MissedQuestion[]) => void;
  onClose: () => void;
}

const STORAGE_SESSION_KEY = 'tolc_master_session_persistence';

const LearningSession: React.FC<SessionProps> = ({ user, module, onComplete, onClose }) => {
  const t = T[user.language];
  const isDark = user.theme === 'dark';

  const [step, setStep] = useState(0);
  const [totalSteps] = useState(module.type === 'simulado' ? 25 : 8);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const [timeLeft, setTimeLeft] = useState(module.type === 'simulado' ? 1800 : 0);
  const [sessionMissed, setSessionMissed] = useState<MissedQuestion[]>([]);

  const generateQuestion = (diff: number) => {
    const type = Math.floor(Math.random() * 5);
    const subjects = ['Logarithms', 'Functions', 'Logic', 'Physics', 'Geometry'];
    const subject = subjects[type % subjects.length];

    if (type === 0) {
      const base = 2;
      const exp = Math.floor(Math.random() * 4) + 3;
      const res = Math.pow(base, exp);
      return { subject, q: `Calcule: log${base}(${res} / 4) + log${base}(2)`, ans: (exp - 1).toString(), options: [(exp-1).toString(), exp.toString(), (exp+1).toString(), "4"].sort(() => Math.random() - 0.5) };
    } else if (type === 1) {
      const c = Math.floor(Math.random() * 10) + 2;
      return { subject, q: `Dada f(x) = x² - ${c}x. Qual o valor de f'(5)?`, ans: (10 - c).toString(), options: [(10-c).toString(), (5-c).toString(), "10", "5"].sort(() => Math.random() - 0.5) };
    } else if (type === 2) {
      return { subject, q: "Se 'P ou Q' é falso, então:", ans: "P e Q são falsos", options: ["P é verdadeiro", "Q é verdadeiro", "P e Q são falsos", "P é falso e Q é verdadeiro"].sort(() => Math.random() - 0.5) };
    }
    const val1 = 10 + diff;
    return { subject, q: `Uma força de ${val1}N atua em um corpo de 2kg. A aceleração é:`, ans: (val1/2).toString() + " m/s²", options: [(val1/2).toString() + " m/s²", val1.toString() + " m/s²", "5 m/s²", "2 m/s²"].sort(() => Math.random() - 0.5) };
  };

  const [currentQuestion, setCurrentQuestion] = useState(() => generateQuestion(module.difficulty));

  // Load saved session on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_SESSION_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.moduleId === module.id && data.userId === user.id) {
          setStep(data.step);
          setSessionMissed(data.sessionMissed);
          setTimeLeft(data.timeLeft);
          setCurrentQuestion(data.currentQuestion);
        }
      } catch (e) {
        console.error("Failed to load session", e);
      }
    }
  }, [module.id, user.id]);

  // Save session on changes
  useEffect(() => {
    const sessionData = {
      moduleId: module.id,
      userId: user.id,
      step,
      sessionMissed,
      timeLeft,
      currentQuestion
    };
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(sessionData));
  }, [step, sessionMissed, timeLeft, currentQuestion, module.id, user.id]);

  // Timer logic for Simulado
  useEffect(() => {
    if (module.type === 'simulado' && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [module.type, timeLeft]);

  const handleAnswer = async (selected: string) => {
    const correct = selected === currentQuestion.ans;
    setIsCorrect(correct);
    
    if (!correct) {
      const missed: MissedQuestion = {
        id: Date.now().toString(),
        question: currentQuestion.q,
        yourAnswer: selected,
        correctAnswer: currentQuestion.ans,
        subject: currentQuestion.subject,
        timestamp: Date.now()
      };
      setSessionMissed(prev => [...prev, missed]);
      
      setLoadingExplanation(true);
      try {
        const expl = await getExplanation(currentQuestion.q, selected, currentQuestion.ans, user.language);
        setExplanation(expl || "Error");
      } catch (e) { setExplanation("AI Offline."); }
      finally { setLoadingExplanation(false); }
    }
  };

  const handleNext = () => {
    if (step + 1 >= totalSteps) {
      localStorage.removeItem(STORAGE_SESSION_KEY);
      onComplete(sessionMissed);
    } else {
      const nextStep = step + 1;
      setStep(nextStep);
      setIsCorrect(null);
      setExplanation(null);
      setCurrentQuestion(generateQuestion(module.difficulty + nextStep));
    }
  };

  const handleManualClose = () => {
    // We keep the progress in localStorage so they can resume later
    onClose();
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className={`fixed inset-0 z-[200] flex flex-col p-6 overflow-y-auto transition-all ${isDark ? 'bg-slate-950 text-white' : 'bg-white text-slate-900'}`}>
      <div className="max-w-3xl mx-auto w-full">
        <div className="flex items-center gap-6 mb-12 pt-4">
          <button onClick={handleManualClose} className="text-slate-400 text-3xl font-black">✕</button>
          <div className={`flex-1 h-3 rounded-full border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-50'}`}>
            <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${((step + 1) / totalSteps) * 100}%` }} />
          </div>
          <div className="flex flex-col items-end">
             <span className="font-black text-xs text-slate-500">{step + 1} / {totalSteps}</span>
             {module.type === 'simulado' && <span className={`text-lg font-black ${timeLeft < 300 ? 'text-red-500 animate-pulse' : 'text-blue-500'}`}>⏱️ {formatTime(timeLeft)}</span>}
          </div>
        </div>

        <div className="mb-10">
          <span className={`text-[10px] font-black uppercase px-4 py-1.5 rounded-full border mb-4 inline-block ${isDark ? 'bg-blue-900/20 text-blue-400 border-blue-800' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
            {currentQuestion.subject} • {t.difficulty} {module.difficulty + step}
          </span>
          <h2 className="text-3xl md:text-4xl font-black leading-tight">{currentQuestion.q}</h2>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {currentQuestion.options.map((opt, i) => (
            <button
              key={i}
              disabled={isCorrect !== null}
              onClick={() => handleAnswer(opt)}
              className={`p-6 rounded-[25px] border-4 text-left font-black transition-all text-xl flex items-center gap-4 ${
                isCorrect === null ? (isDark ? 'border-slate-800 bg-slate-900 hover:border-slate-700' : 'border-slate-50 bg-slate-50 hover:border-slate-200') : 
                opt === currentQuestion.ans ? 'border-green-500 bg-green-500/10 text-green-500 shadow-lg shadow-green-500/10' : 'border-transparent opacity-30 scale-95'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border text-sm ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>{String.fromCharCode(65+i)}</div>
              {opt}
            </button>
          ))}
        </div>

        {isCorrect !== null && (
          <div className={`mt-10 p-8 rounded-[40px] shadow-2xl animate-in slide-in-from-bottom-10 ${isCorrect ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
            <h3 className="text-2xl font-black mb-4 flex items-center gap-3">
              {isCorrect ? '🌟 ' + t.correct : '🧠 ' + t.wrong}
            </h3>
            {!isCorrect && (
              <div className="bg-white/10 p-6 rounded-3xl mb-6 font-bold border border-white/20 shadow-inner">
                {loadingExplanation ? <div className="animate-pulse flex items-center gap-2">Generating analysis...</div> : explanation}
              </div>
            )}
            <button onClick={handleNext} className="w-full py-5 bg-white text-slate-900 rounded-[25px] font-black hover:scale-[1.02] active:scale-95 transition-all shadow-xl">
              {step + 1 >= totalSteps ? t.finish : t.next}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LearningSession;
