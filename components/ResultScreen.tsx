import React from 'react';
import { GameSession } from '../types';
import { RefreshCcw, Trophy, Home } from 'lucide-react';

interface ResultScreenProps {
  session: GameSession;
  onRestart: () => void;
  onHome: () => void;
}

const ResultScreen: React.FC<ResultScreenProps> = ({ session, onRestart, onHome }) => {
  const maxScore = session.questions.length * 10;
  const percentage = (session.score / maxScore) * 100;

  let message = "";
  if (percentage === 100) message = "Perfect! You're a Star!";
  else if (percentage >= 80) message = "Amazing Job!";
  else if (percentage >= 60) message = "Good Effort!";
  else message = "Keep Practicing!";

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 max-w-lg mx-auto w-full text-center">
      
      <div className="bg-white p-8 rounded-3xl shadow-xl border-4 border-indigo-100 w-full flex flex-col items-center">
        <div className="bg-yellow-100 p-6 rounded-full mb-6 animate-bounce">
          <Trophy className="w-16 h-16 text-yellow-600" />
        </div>

        <h2 className="text-3xl font-bold text-gray-800 mb-2">{message}</h2>
        <p className="text-gray-500 mb-8">You scored {session.score} out of {maxScore}</p>

        <div className="flex flex-col gap-4 w-full">
          <button
            onClick={onRestart}
            className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-500 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-200"
          >
            <RefreshCcw size={20} />
            Play Again
          </button>
          
          <button
            onClick={onHome}
            className="w-full py-4 bg-white border-2 border-gray-200 text-gray-600 rounded-xl font-bold text-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
          >
            <Home size={20} />
            Back to Menu
          </button>
        </div>
      </div>
      
      {/* Question Summary */}
      <div className="mt-8 w-full">
        <h3 className="text-left text-gray-400 font-bold mb-4 uppercase text-sm tracking-wider">Word Summary</h3>
        <div className="space-y-3">
            {session.questions.map((q, idx) => (
                <div key={idx} className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-gray-100">
                    <span className="font-semibold text-gray-700">{q.word}</span>
                    <span className={`text-sm font-bold ${session.results[idx] ? 'text-green-500' : 'text-red-400'}`}>
                        {session.results[idx] ? 'Correct' : 'Missed'}
                    </span>
                </div>
            ))}
        </div>
      </div>

    </div>
  );
};

export default ResultScreen;