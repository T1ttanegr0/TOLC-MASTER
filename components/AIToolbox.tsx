
import React, { useState, useRef } from 'react';
import { analyzeStudyImage, editStudyImage, generateFlashcardContent } from '../services/geminiService';
import { User } from '../types';
import { LANGUAGES } from '../constants';

const AIToolbox: React.FC<{ user: User }> = ({ user }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [flashcardResult, setFlashcardResult] = useState<{front: string, back: string} | null>(null);
  const [prompt, setPrompt] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'analyze' | 'edit' | 'flashcard'>('analyze');

  const t = (LANGUAGES[user.language] as any);
  const isDark = user.theme === 'dark';

  const handleAction = async () => {
    if (mode === 'flashcard') {
      if (!prompt.trim()) return;
      setLoading(true);
      setResult(null);
      setEditedImage(null);
      setFlashcardResult(null);
      try {
        const content = await generateFlashcardContent(prompt, user.language);
        setFlashcardResult(content);
      } catch (err) {
        setResult(t.aiError);
      } finally {
        setLoading(false);
      }
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setResult(null);
    setEditedImage(null);
    setFlashcardResult(null);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = (reader.result as string).split(',')[1];
      try {
        if (mode === 'analyze') {
          const analysis = await analyzeStudyImage(base64, prompt);
          setResult(analysis || t.aiNoResult);
        } else if (mode === 'edit') {
          const edited = await editStudyImage(base64, prompt || "Make this study note professional and clear");
          setEditedImage(edited);
        }
      } catch (err) {
        console.error(err);
        setResult(t.aiError);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className={`p-8 rounded-[40px] border shadow-sm ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
        <h2 className={`text-2xl font-black mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>{t.aiLabTitle}</h2>
        <p className="text-slate-500 font-medium mb-8">{t.aiLabDesc}</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <button 
            onClick={() => { setMode('analyze'); setFlashcardResult(null); setResult(null); }}
            className={`p-6 rounded-3xl border-4 transition-all text-left group ${mode === 'analyze' ? 'border-emerald-500 bg-emerald-500/5' : (isDark ? 'border-slate-800 bg-slate-800/50' : 'border-slate-50 bg-slate-50')}`}
          >
            <span className="text-3xl mb-3 block group-hover:scale-125 transition-transform">🔍</span>
            <p className={`font-black text-lg ${isDark ? 'text-white' : 'text-slate-800'}`}>{t.aiAnalyzeTitle}</p>
            <p className="text-xs text-slate-500 font-bold mt-1 uppercase tracking-tight">{t.aiAnalyzeDesc}</p>
          </button>
          <button 
            onClick={() => { setMode('edit'); setFlashcardResult(null); setResult(null); }}
            className={`p-6 rounded-3xl border-4 transition-all text-left group ${mode === 'edit' ? 'border-blue-500 bg-blue-500/5' : (isDark ? 'border-slate-800 bg-slate-800/50' : 'border-slate-50 bg-slate-50')}`}
          >
            <span className="text-3xl mb-3 block group-hover:scale-125 transition-transform">🎨</span>
            <p className={`font-black text-lg ${isDark ? 'text-white' : 'text-slate-800'}`}>{t.aiEditTitle}</p>
            <p className="text-xs text-slate-500 font-bold mt-1 uppercase tracking-tight">{t.aiEditDesc}</p>
          </button>
          <button 
            onClick={() => { setMode('flashcard'); setFlashcardResult(null); setResult(null); }}
            className={`p-6 rounded-3xl border-4 transition-all text-left group ${mode === 'flashcard' ? 'border-violet-500 bg-violet-500/5' : (isDark ? 'border-slate-800 bg-slate-800/50' : 'border-slate-50 bg-slate-50')}`}
          >
            <span className="text-3xl mb-3 block group-hover:scale-125 transition-transform">🃏</span>
            <p className={`font-black text-lg ${isDark ? 'text-white' : 'text-slate-800'}`}>{t.aiFlashcardManualTitle}</p>
            <p className="text-xs text-slate-500 font-bold mt-1 uppercase tracking-tight">{t.aiFlashcardManualDesc}</p>
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">{t.aiAdditionalInstr}</label>
            <input 
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={mode === 'analyze' ? t.aiAnalyzePlaceholder : mode === 'edit' ? t.aiEditPlaceholder : t.aiFlashcardPlaceholder}
              className={`w-full p-4 border-2 rounded-2xl outline-none transition-all font-bold ${isDark ? 'bg-slate-800 border-slate-700 text-white focus:border-violet-500' : 'bg-slate-50 border-slate-100 focus:border-violet-500'}`}
            />
          </div>

          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
            accept="image/*"
          />

          <button
            onClick={handleAction}
            disabled={loading}
            className={`w-full py-5 text-white font-black rounded-[25px] transition-all flex items-center justify-center gap-3 shadow-xl ${loading ? 'bg-slate-700' : 'bg-slate-900 hover:scale-[1.02] active:scale-95'}`}
          >
            {loading ? (
              <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              mode === 'flashcard' ? <>🚀 {t.aiGenerateFlashcard}</> : <>📷 {mode === 'analyze' ? t.aiCaptureAnalyze : t.aiCaptureEdit}</>
            )}
          </button>
        </div>
      </div>

      {(result || editedImage || flashcardResult || loading) && (
        <div className={`p-8 rounded-[40px] border shadow-2xl animate-in fade-in slide-in-from-bottom-6 duration-500 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <h3 className={`text-xl font-black mb-6 flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
            ✨ {t.aiResult}: {mode === 'analyze' ? t.aiAnalysis : mode === 'edit' ? t.aiEdition : t.flashcardsTitle}
          </h3>
          
          {loading ? (
            <div className="space-y-4">
              <div className={`h-4 rounded-full w-3/4 animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`} />
              <div className={`h-4 rounded-full w-full animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`} />
              <div className={`h-4 rounded-full w-5/6 animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`} />
            </div>
          ) : result ? (
            <div className={`prose max-w-none font-bold leading-relaxed whitespace-pre-wrap ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {result}
            </div>
          ) : editedImage ? (
            <div className="flex flex-col items-center gap-6">
              <img src={editedImage} alt="Edited result" className="rounded-3xl max-w-full shadow-2xl border-4 border-white" />
              <a 
                href={editedImage} 
                download="tolc-master-ai-note.png"
                className="px-10 py-4 bg-emerald-500 text-white rounded-full font-black hover:bg-emerald-600 transition-all shadow-lg"
              >
                💾 {t.aiDownload}
              </a>
            </div>
          ) : flashcardResult ? (
            <div className="space-y-6">
              <div className={`p-6 rounded-3xl border-2 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                <p className="text-[10px] font-black uppercase text-blue-500 mb-2">{t.cardFront}</p>
                <p className="text-lg font-black">{flashcardResult.front}</p>
              </div>
              <div className={`p-6 rounded-3xl border-2 ${isDark ? 'bg-emerald-900/20 border-emerald-800/50' : 'bg-emerald-50 border-emerald-100'}`}>
                <p className="text-[10px] font-black uppercase text-emerald-500 mb-2">{t.cardBack}</p>
                <p className="text-lg font-bold leading-relaxed">{flashcardResult.back}</p>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default AIToolbox;
