
import React, { useState } from 'react';
import { User, StudyPlan } from '../types';
import { LANGUAGES } from '../constants';

interface PlanProps {
  user: User;
  onSave: (plan: StudyPlan, examDate?: string, restDay?: number) => void;
}

const StudyPlanView: React.FC<PlanProps> = ({ user, onSave }) => {
  const t = (LANGUAGES[user.language] as any);
  const [localPlan, setLocalPlan] = useState<StudyPlan>(user.studyPlan);
  const [examDate, setExamDate] = useState(user.examDate || '');
  const [restDay, setRestDay] = useState(user.restDay ?? 0);

  const toggleDay = (day: number) => {
    const days = [...localPlan.daysPerWeek];
    if (days.includes(day)) {
      setLocalPlan({ ...localPlan, daysPerWeek: days.filter(d => d !== day) });
    } else {
      setLocalPlan({ ...localPlan, daysPerWeek: [...days, day].sort() });
    }
  };

  const dayLabels = user.language === 'pt' ? ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] : 
                    user.language === 'it' ? ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'] :
                    user.language === 'ru' ? ['Вск', 'Пнд', 'Втр', 'Срд', 'Чтв', 'Птн', 'Сбт'] :
                    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className={`p-8 rounded-[40px] border shadow-sm space-y-10 ${user.theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100'}`}>
      <div>
        <h2 className="text-2xl font-black mb-2">{t.studyPlanTitle} 📅</h2>
        <p className="text-slate-500 font-bold">{t.studyPlanSub}</p>
      </div>

      <div className="space-y-8">
        {/* Exam Date */}
        <div>
          <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-4">{t.examDate}</label>
          <input 
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            className={`w-full p-4 rounded-2xl border-2 font-black outline-none focus:border-blue-500 transition-all ${user.theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-50'}`}
          />
        </div>

        {/* Rest Day Selection */}
        <div>
          <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-4">{t.restDay}</label>
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3, 4, 5, 6].map(day => (
              <button
                key={day}
                onClick={() => setRestDay(day)}
                className={`flex-1 py-3 rounded-xl font-black text-xs transition-all ${
                  restDay === day ? 'bg-emerald-500 text-white shadow-lg' : (user.theme === 'dark' ? 'bg-slate-800 text-slate-500' : 'bg-slate-50 text-slate-400')
                }`}
              >
                {dayLabels[day]}
              </button>
            ))}
          </div>
        </div>

        {/* Study Days */}
        <div>
          <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-4">{t.daysWeek}</label>
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3, 4, 5, 6].map(day => (
              <button
                key={day}
                onClick={() => toggleDay(day)}
                className={`w-10 h-10 md:w-12 md:h-12 rounded-2xl font-black flex items-center justify-center transition-all ${
                  localPlan.daysPerWeek.includes(day) ? 'bg-blue-500 text-white shadow-lg' : (user.theme === 'dark' ? 'bg-slate-800 text-slate-500' : 'bg-slate-50 text-slate-400')
                }`}
              >
                {dayLabels[day].charAt(0)}
              </button>
            ))}
          </div>
        </div>

        {/* Minutes per Day */}
        <div>
          <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-4">{t.minutesDay}</label>
          <div className="flex items-center gap-6">
            <input 
              type="range" 
              min="15" 
              max="240" 
              step="15"
              value={localPlan.dailyMinutes}
              onChange={(e) => setLocalPlan({ ...localPlan, dailyMinutes: parseInt(e.target.value) })}
              className="flex-1 h-3 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-500"
            />
            <span className="w-16 text-center font-black text-blue-600 text-xl">{localPlan.dailyMinutes}m</span>
          </div>
        </div>

        <button 
          onClick={() => onSave(localPlan, examDate, restDay)}
          className="w-full py-5 bg-slate-900 text-white rounded-[25px] font-black hover:scale-[1.02] active:scale-95 transition-all shadow-xl"
        >
          {t.savePlan}
        </button>
      </div>

      <div className={`p-6 rounded-3xl border ${user.theme === 'dark' ? 'bg-blue-900/10 border-blue-800' : 'bg-blue-50 border-blue-100'}`}>
        <h3 className="font-black text-blue-500 mb-2">💡 {t.aiTipTitle}</h3>
        <p className={`text-sm font-medium leading-relaxed ${user.theme === 'dark' ? 'text-blue-200' : 'text-blue-600'}`}>
          {t.restDayTip}
        </p>
      </div>
    </div>
  );
};

export default StudyPlanView;
