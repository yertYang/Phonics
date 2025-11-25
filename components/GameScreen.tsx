import React, { useState, useEffect, useRef } from 'react';
import { GameSession, QuizQuestion } from '../types';
import { generateWordAudio } from '../services/geminiService';
import { Volume2, Loader2, ArrowRight, CheckCircle2, XCircle, Lightbulb } from 'lucide-react';

interface GameScreenProps {
  gameSession: GameSession;
  onUpdateSession: (session: GameSession) => void;
  onFinish: () => void;
}

const GameScreen: React.FC<GameScreenProps> = ({ gameSession, onUpdateSession, onFinish }) => {
  const currentQ = gameSession.questions[gameSession.currentQuestionIndex];
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);

  // Initialize Audio Context
  useEffect(() => {
    if (!audioContextRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContextClass({ sampleRate: 24000 });
    }
    // Clean up audio buffer when question changes
    audioBufferRef.current = null;
    setIsCorrect(null);
    setSelectedOption(null);
    setIsPlaying(false);
    
    // Auto-fetch audio when entering new question
    loadAudio(currentQ.word);
    
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQ]);

  const loadAudio = async (word: string) => {
    if (audioBufferRef.current) return; // Already loaded
    
    setIsAudioLoading(true);
    try {
      if (audioContextRef.current) {
        const buffer = await generateWordAudio(word, audioContextRef.current);
        audioBufferRef.current = buffer;
      }
    } catch (e) {
      console.error("Failed to load audio", e);
    } finally {
      setIsAudioLoading(false);
    }
  };

  const playAudio = async () => {
    if (!audioContextRef.current || isAudioLoading) return;

    if (audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume();
    }

    if (!audioBufferRef.current) {
      // Try loading again if missing
      await loadAudio(currentQ.word);
      if (!audioBufferRef.current) return;
    }

    setIsPlaying(true);
    const source = audioContextRef.current.createBufferSource();
    source.buffer = audioBufferRef.current;
    source.connect(audioContextRef.current.destination);
    source.onended = () => setIsPlaying(false);
    source.start();
  };

  const handleOptionClick = (index: number) => {
    if (selectedOption !== null) return; // Already answered

    setSelectedOption(index);
    const correct = index === currentQ.correctIndex;
    setIsCorrect(correct);

    // Update session score
    const newResults = [...gameSession.results];
    newResults[gameSession.currentQuestionIndex] = correct;
    
    onUpdateSession({
      ...gameSession,
      score: correct ? gameSession.score + 10 : gameSession.score,
      results: newResults
    });

    if (correct) {
      // Play a happy ding (optional system sound logic could go here)
    }
  };

  const handleNext = () => {
    if (gameSession.currentQuestionIndex >= gameSession.questions.length - 1) {
      onFinish();
    } else {
      onUpdateSession({
        ...gameSession,
        currentQuestionIndex: gameSession.currentQuestionIndex + 1
      });
    }
  };

  // Determine button styles based on state
  const getButtonClass = (index: number) => {
    const baseClass = "p-6 rounded-2xl text-2xl font-bold shadow-sm border-b-4 transition-all w-full relative";
    
    if (selectedOption === null) {
      return `${baseClass} bg-white hover:bg-indigo-50 border-indigo-200 text-indigo-900 hover:-translate-y-1 hover:shadow-md`;
    }

    // Reveal phase
    if (index === currentQ.correctIndex) {
      return `${baseClass} bg-green-500 border-green-700 text-white`;
    }
    
    if (index === selectedOption && index !== currentQ.correctIndex) {
      return `${baseClass} bg-red-400 border-red-600 text-white opacity-80`;
    }

    return `${baseClass} bg-gray-100 border-gray-300 text-gray-400 opacity-50`;
  };

  return (
    <div className="flex flex-col items-center justify-between min-h-screen p-6 max-w-lg mx-auto w-full">
      
      {/* Top Bar */}
      <div className="w-full flex justify-between items-center mb-6">
        <div className="text-gray-500 font-bold">
          Q {gameSession.currentQuestionIndex + 1} / {gameSession.questions.length}
        </div>
        <div className="bg-indigo-100 px-4 py-1 rounded-full text-indigo-700 font-bold">
          Score: {gameSession.score}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center w-full gap-8">
        
        {/* Audio Button */}
        <button
          onClick={playAudio}
          disabled={isAudioLoading}
          className={`
            w-32 h-32 rounded-full flex items-center justify-center shadow-lg border-b-8 transition-all active:border-b-0 active:mt-2
            ${isPlaying 
              ? 'bg-amber-400 border-amber-600 scale-105' 
              : 'bg-indigo-500 border-indigo-700 hover:bg-indigo-400'
            }
          `}
        >
          {isAudioLoading ? (
            <Loader2 className="w-12 h-12 text-white animate-spin" />
          ) : (
            <Volume2 className={`w-12 h-12 text-white ${isPlaying ? 'animate-pulse' : ''}`} />
          )}
        </button>
        <p className="text-gray-400 text-sm font-medium">Tap to Listen</p>

        {/* Sentence Hint */}
        <div className="text-xl text-center text-gray-600 font-medium bg-white px-6 py-4 rounded-xl shadow-sm border border-gray-100 w-full">
          {selectedOption !== null 
            ? currentQ.sentence.replace('___', currentQ.word)
            : currentQ.sentence
          }
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-2 gap-4 w-full">
          {currentQ.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => handleOptionClick(idx)}
              disabled={selectedOption !== null}
              className={getButtonClass(idx)}
            >
              {option}
              {selectedOption !== null && idx === currentQ.correctIndex && (
                 <CheckCircle2 className="absolute top-2 right-2 w-5 h-5 text-white/90" />
              )}
              {selectedOption === idx && idx !== currentQ.correctIndex && (
                 <XCircle className="absolute top-2 right-2 w-5 h-5 text-white/90" />
              )}
            </button>
          ))}
        </div>

        {/* Explanation Message (Only on Incorrect) */}
        {selectedOption !== null && !isCorrect && (
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-amber-800 text-sm w-full animate-pop flex gap-3 items-start">
            <Lightbulb className="w-5 h-5 shrink-0 mt-0.5 text-amber-500" />
            <div>
              <span className="font-bold block mb-1">Learning Tip:</span>
              {currentQ.explanation}
            </div>
          </div>
        )}
      </div>

      {/* Footer / Next Button */}
      <div className="h-20 w-full flex items-center justify-center mt-6">
        {selectedOption !== null && (
          <button
            onClick={handleNext}
            className={`
              flex items-center gap-2 px-8 py-4 rounded-full text-xl font-bold shadow-lg transition-all animate-pop
              ${isCorrect 
                ? 'bg-green-500 text-white hover:bg-green-400 shadow-green-200' 
                : 'bg-gray-800 text-white hover:bg-gray-700'
              }
            `}
          >
            {gameSession.currentQuestionIndex >= gameSession.questions.length - 1 ? 'Finish' : 'Next Word'}
            <ArrowRight className="w-6 h-6" />
          </button>
        )}
      </div>

    </div>
  );
};

export default GameScreen;