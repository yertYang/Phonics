import React, { useRef, useState, useEffect } from 'react';
import { PhonicsLesson } from '../types';
import { BookOpen, Volume2, ArrowRight, Star, AlertCircle } from 'lucide-react';
import { generateWordAudio } from '../services/geminiService';

interface LearnScreenProps {
  lesson: PhonicsLesson;
  onStartQuiz: () => void;
  onBack: () => void;
}

const LearnScreen: React.FC<LearnScreenProps> = ({ lesson, onStartQuiz, onBack }) => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const [playingWord, setPlayingWord] = useState<string | null>(null);
  const [failedWords, setFailedWords] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!audioContextRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContextClass({ sampleRate: 24000 });
    }
  }, []);

  const playWord = async (word: string) => {
    if (playingWord || !audioContextRef.current) return;
    
    setPlayingWord(word);
    
    // Clean up previous errors for this word
    if (failedWords.has(word)) {
        const newFailed = new Set(failedWords);
        newFailed.delete(word);
        setFailedWords(newFailed);
    }

    if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
    }

    try {
        const buffer = await generateWordAudio(word, audioContextRef.current);
        const source = audioContextRef.current.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContextRef.current.destination);
        source.onended = () => setPlayingWord(null);
        source.start();
    } catch (e) {
        console.error("Audio playback failed", e);
        setPlayingWord(null);
        setFailedWords(prev => new Set(prev).add(word));
    }
  };

  return (
    <div className="flex flex-col items-center min-h-screen p-4 bg-gradient-to-b from-indigo-50 to-white w-full max-w-2xl mx-auto">
      
      {/* Header */}
      <div className="w-full flex justify-between items-center mb-6 pt-4">
        <button onClick={onBack} className="text-gray-400 hover:text-gray-600 font-bold text-sm">
           &larr; Back
        </button>
        <div className="flex items-center gap-2 text-indigo-600">
            <BookOpen className="w-5 h-5" />
            <span className="font-bold uppercase tracking-wide text-sm">Learning Mode</span>
        </div>
      </div>

      <div className="w-full text-center mb-8">
        <h1 className="text-4xl font-bold text-indigo-800 mb-3">{lesson.title}</h1>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-indigo-100 inline-block">
            <p className="text-lg text-gray-600 font-medium leading-relaxed">
                {lesson.generalExplanation}
            </p>
        </div>
      </div>

      {/* Patterns List */}
      <div className="w-full space-y-6 flex-1">
        {lesson.patterns.map((pattern, idx) => (
            <div key={idx} className="bg-white rounded-3xl p-6 shadow-md border-l-8 border-indigo-400">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 border-b border-gray-100 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-100 w-12 h-12 flex items-center justify-center rounded-full text-indigo-700 font-bold text-xl">
                            {pattern.combination}
                        </div>
                        <span className="text-gray-500 font-medium italic">{pattern.explanation}</span>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                    {pattern.examples.map((word) => (
                        <button
                            key={word}
                            onClick={() => playWord(word)}
                            disabled={!!playingWord}
                            className={`
                                py-2 px-3 rounded-lg border-2 text-center font-bold transition-all
                                flex items-center justify-center gap-2 relative
                                ${failedWords.has(word) 
                                    ? 'bg-red-50 border-red-200 text-red-400' 
                                    : playingWord === word 
                                        ? 'bg-amber-100 border-amber-400 text-amber-800 scale-95' 
                                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-indigo-50 hover:border-indigo-300'
                                }
                            `}
                        >
                            {word}
                            {failedWords.has(word) ? (
                                <AlertCircle size={14} className="text-red-400" />
                            ) : playingWord === word ? (
                                <Volume2 size={14} className="animate-pulse" />
                            ) : (
                                <Volume2 size={14} className="opacity-30" />
                            )}
                        </button>
                    ))}
                </div>
            </div>
        ))}
      </div>

      {/* Start Quiz Action */}
      <div className="sticky bottom-4 w-full mt-8">
        <button
            onClick={onStartQuiz}
            className="w-full py-4 bg-green-500 text-white rounded-2xl font-bold text-xl shadow-lg shadow-green-200 hover:bg-green-400 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-3"
        >
            <Star className="fill-current" />
            Practice in Game
            <ArrowRight />
        </button>
      </div>

    </div>
  );
};

export default LearnScreen;