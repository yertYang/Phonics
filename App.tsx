import React, { useState } from 'react';
import { AppState, PhonicsRule, GameSession, PhonicsLesson } from './types';
import MenuScreen from './components/MenuScreen';
import GameScreen from './components/GameScreen';
import ResultScreen from './components/ResultScreen';
import LearnScreen from './components/LearnScreen';
import { generatePhonicsQuestions, generatePhonicsLesson, analyzeCustomWords } from './services/geminiService';
import { Loader2, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.MENU);
  const [currentRule, setCurrentRule] = useState<PhonicsRule | null>(null);
  const [currentLesson, setCurrentLesson] = useState<PhonicsLesson | null>(null);
  const [gameSession, setGameSession] = useState<GameSession | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  
  // Settings
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [customWords, setCustomWords] = useState<string[]>([]);

  // 1. User selects a standard rule
  const handleSelectRule = async (rule: PhonicsRule) => {
    setCurrentRule(rule);
    setCustomWords([]); // Clear custom words
    setAppState(AppState.LOADING_LESSON);
    setErrorMsg('');

    try {
      // Pass questionCount so the lesson includes enough words for the quiz
      const lesson = await generatePhonicsLesson(rule.name, questionCount);
      setCurrentLesson(lesson);
      setAppState(AppState.LEARNING);
    } catch (e) {
      console.error(e);
      setErrorMsg("Couldn't load the lesson content. Please check your API Key.");
      setAppState(AppState.ERROR);
    }
  };

  // 1b. User enters custom words
  const handleCustomWords = async (words: string[]) => {
    setCustomWords(words);
    setCurrentRule(null); // Clear standard rule
    setAppState(AppState.LOADING_LESSON);
    setErrorMsg('');

    try {
      const lesson = await analyzeCustomWords(words);
      setCurrentLesson(lesson);
      setAppState(AppState.LEARNING);
    } catch (e) {
      console.error(e);
      setErrorMsg("Couldn't analyze your words. Please try again.");
      setAppState(AppState.ERROR);
    }
  };

  // 2. User finishes reading lesson -> Load the Quiz
  const handleStartQuiz = async () => {
    setAppState(AppState.LOADING_QUIZ);
    setErrorMsg('');

    try {
      let questions;
      
      if (customWords.length > 0) {
        // Generate quiz from custom words (already analyzed in lesson, but passed again for quiz generation)
        questions = await generatePhonicsQuestions("Custom List", questionCount, customWords);
      } else if (currentLesson && currentLesson.patterns) {
        // IMPORTANT: Extract words from the lesson patterns to ensure we quiz on what was just learned.
        const lessonWords = currentLesson.patterns.flatMap(p => p.examples);
        // Filter empty or duplicates
        const uniqueLessonWords = Array.from(new Set(lessonWords.filter(w => w)));
        
        if (uniqueLessonWords.length === 0) {
             // Fallback to rule-based generation if lesson extraction fails
             if (currentRule) {
                 questions = await generatePhonicsQuestions(currentRule.promptTopic, questionCount);
             } else {
                 throw new Error("No words found in lesson.");
             }
        } else {
            // Generate quiz using the specific words from the lesson
            questions = await generatePhonicsQuestions(currentLesson.title, questionCount, uniqueLessonWords);
        }
      } else {
        throw new Error("No rule or custom words available");
      }
      
      setGameSession({
        questions,
        currentQuestionIndex: 0,
        score: 0,
        results: new Array(questions.length).fill(false)
      });
      
      setAppState(AppState.PLAYING);
    } catch (e) {
      console.error(e);
      setErrorMsg("Oops! Couldn't load the game words.");
      setAppState(AppState.ERROR);
    }
  }

  const handleUpdateSession = (session: GameSession) => {
    setGameSession(session);
  };

  const handleFinishGame = () => {
    setAppState(AppState.GAME_OVER);
  };

  const handleRestart = () => {
    // If we have a lesson loaded, go back to it
    if (currentLesson) {
      setAppState(AppState.LEARNING);
    } else {
      setAppState(AppState.MENU);
    }
  };

  const goHome = () => {
    setAppState(AppState.MENU);
    setGameSession(null);
    setCurrentRule(null);
    setCurrentLesson(null);
    setCustomWords([]);
  };

  // --- Render Views ---

  if (appState === AppState.LOADING_LESSON) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-indigo-50 p-6 text-center">
        <Loader2 className="w-16 h-16 text-indigo-500 animate-spin mb-6" />
        <h2 className="text-2xl font-bold text-indigo-900 mb-2">Preparing your Lesson...</h2>
        <p className="text-gray-500">
            {customWords.length > 0 ? "Analyzing your custom words..." : "Gemini is gathering words and pictures!"}
        </p>
      </div>
    );
  }

  if (appState === AppState.LEARNING && currentLesson) {
    return (
      <LearnScreen 
        lesson={currentLesson}
        onStartQuiz={handleStartQuiz}
        onBack={goHome}
      />
    )
  }

  if (appState === AppState.LOADING_QUIZ) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-indigo-50 p-6 text-center">
        <Loader2 className="w-16 h-16 text-green-500 animate-spin mb-6" />
        <h2 className="text-2xl font-bold text-indigo-900 mb-2">Getting the Game Ready...</h2>
        <p className="text-gray-500">Creating challenges from your lesson!</p>
      </div>
    );
  }

  if (appState === AppState.ERROR) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-red-50 p-6 text-center">
        <AlertCircle className="w-16 h-16 text-red-500 mb-6" />
        <h2 className="text-2xl font-bold text-red-900 mb-2">Oh no!</h2>
        <p className="text-gray-600 mb-8 max-w-md">{errorMsg}</p>
        <button 
            onClick={goHome}
            className="px-6 py-3 bg-white border border-gray-300 rounded-xl text-gray-700 font-bold hover:bg-gray-100"
        >
            Back to Home
        </button>
      </div>
    );
  }

  if (appState === AppState.PLAYING && gameSession) {
    return (
      <GameScreen 
        gameSession={gameSession}
        onUpdateSession={handleUpdateSession}
        onFinish={handleFinishGame}
      />
    );
  }

  if (appState === AppState.GAME_OVER && gameSession) {
    return (
      <ResultScreen 
        session={gameSession}
        onRestart={handleRestart}
        onHome={goHome}
      />
    );
  }

  return (
    <MenuScreen 
      onSelectRule={handleSelectRule} 
      onCustomWords={handleCustomWords}
      questionCount={questionCount}
      setQuestionCount={setQuestionCount}
    />
  );
};

export default App;