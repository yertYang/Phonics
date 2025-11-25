export enum AppState {
  MENU = 'MENU',
  LOADING_LESSON = 'LOADING_LESSON',
  LEARNING = 'LEARNING',
  LOADING_QUIZ = 'LOADING_QUIZ',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  ERROR = 'ERROR'
}

export interface PhonicsRule {
  id: string;
  name: string;
  description: string;
  promptTopic: string;
  color: string;
  icon: string;
}

export interface PhonicsPattern {
  combination: string; // e.g., "ai", "ay", "a_e"
  explanation: string; // e.g., "Used in the middle of words"
  examples: string[]; // e.g., ["rain", "wait"]
}

export interface PhonicsLesson {
  title: string;
  generalExplanation: string;
  patterns: PhonicsPattern[];
}

export interface QuizQuestion {
  id: number;
  word: string;
  distractors: string[];
  options: string[]; // word + distractors shuffled
  correctIndex: number; // index in options array
  sentence: string;
  explanation: string; // Explanation for why it's correct or definition
}

export interface GameSession {
  questions: QuizQuestion[];
  currentQuestionIndex: number;
  score: number;
  results: boolean[]; // true for correct, false for incorrect per question
}

export interface AudioCache {
  [word: string]: AudioBuffer;
}