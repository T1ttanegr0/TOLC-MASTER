
export type TolcType = 'TOLC-I' | 'TOLC-E' | 'TOLC-F' | 'TOLC-S' | 'TOLC-B' | 'TOLC-AV' | 'TOLC-PSI';
export type ProficiencyLevel = 'beginner' | 'intermediate' | 'advanced';
export type AppLanguage = 'pt' | 'en' | 'it' | 'ru';
export type Theme = 'light' | 'dark';

export interface MissedQuestion {
  id: string;
  question: string;
  yourAnswer: string;
  correctAnswer: string;
  subject: string;
  timestamp: number;
}

export interface Flashcard {
  id: string;
  subject: string;
  front: string;
  back: string;
  isNew: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  points: number;
  streak: number;
  selectedTolc: TolcType;
  language: AppLanguage;
  theme: Theme;
  subjectMastery: Record<string, number>;
  missedQuestions: MissedQuestion[];
  flashcards: Flashcard[];
  examDate?: string; // ISO Date String
  restDay?: number; // 0-6 (Sunday-Saturday)
  lastStudyDate?: string; // YYYY-MM-DD
  tolcProgress: Record<TolcType, {
    units: StudyUnit[];
    hasCompletedDiagnostic: boolean;
    proficiencyLevel?: ProficiencyLevel;
    highScore?: number;
  }>;
  studyPlan: StudyPlan;
}

export interface StudyPlan {
  dailyMinutes: number;
  goalMastery: number;
  daysPerWeek: number[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date;
}

export interface Friend {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline';
  streak: number;
  points: number;
  lastStudied: string;
}

export interface StudyUnit {
  id: string;
  title: string;
  description: string;
  color: string;
  modules: StudyModule[];
}

export interface StudyModule {
  id: string;
  title: string;
  subject: string;
  description: string;
  type: 'lesson' | 'quiz' | 'exam' | 'simulado';
  source?: 'previous_exam' | 'adaptation';
  completed: boolean;
  locked: boolean;
  difficulty: number;
}

export interface DailyGoal {
  id: string;
  key: string;
  target: number;
  current: number;
  icon: string;
}
