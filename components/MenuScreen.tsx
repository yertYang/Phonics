import React, { useState } from 'react';
import { PhonicsRule } from '../types';
import { Sparkles, Zap, Layers, Star, Heart, Calendar, CalendarDays, Palette, PenTool, PlayCircle, BookOpen, Smile, Cat, Carrot, PersonStanding, Hash, Music, Utensils, Shirt, Users, GraduationCap, Sun, Car, Activity } from 'lucide-react';

interface MenuScreenProps {
  onSelectRule: (rule: PhonicsRule) => void;
  onCustomWords: (words: string[]) => void;
  questionCount: number;
  setQuestionCount: (count: number) => void;
}

const PHONICS_RULES: PhonicsRule[] = [
  {
    id: 'short-vowels',
    name: 'Short Vowels',
    description: 'Cat, Dog, Sun',
    promptTopic: 'CVC words with short vowels (a, e, i, o, u)',
    color: 'bg-green-100 hover:bg-green-200 border-green-400 text-green-800',
    icon: 'star'
  },
  {
    id: 'long-vowels',
    name: 'Long Vowels',
    description: 'Cake, Kite, Boat',
    promptTopic: 'words with long vowel sounds (silent e, vowel teams)',
    color: 'bg-blue-100 hover:bg-blue-200 border-blue-400 text-blue-800',
    icon: 'sparkles'
  },
  {
    id: 'blends',
    name: 'Consonant Blends',
    description: 'Star, Flag, Drum',
    promptTopic: 'words with beginning or ending consonant blends',
    color: 'bg-purple-100 hover:bg-purple-200 border-purple-400 text-purple-800',
    icon: 'zap'
  },
  {
    id: 'digraphs',
    name: 'Digraphs',
    description: 'Ship, Chip, Thin',
    promptTopic: 'words with digraphs (sh, ch, th, wh, ph)',
    color: 'bg-orange-100 hover:bg-orange-200 border-orange-400 text-orange-800',
    icon: 'layers'
  }
];

const VOCAB_RULES: PhonicsRule[] = [
  {
    id: 'daily-vocab',
    name: 'Daily Words',
    description: 'House, Chair, Bed',
    promptTopic: 'Common daily household objects for children',
    color: 'bg-pink-100 hover:bg-pink-200 border-pink-400 text-pink-800',
    icon: 'heart'
  },
  {
    id: 'animals',
    name: 'Animals',
    description: 'Lion, Bear, Fish',
    promptTopic: 'Animals (wild, farm, pets)',
    color: 'bg-amber-100 hover:bg-amber-200 border-amber-400 text-amber-800',
    icon: 'cat'
  },
  {
    id: 'fruit-veg',
    name: 'Fruits & Veggies',
    description: 'Apple, Carrot',
    promptTopic: 'Fruits and Vegetables',
    color: 'bg-lime-100 hover:bg-lime-200 border-lime-400 text-lime-800',
    icon: 'carrot'
  },
  {
    id: 'food-drink',
    name: 'Food & Drink',
    description: 'Pizza, Milk, Bread',
    promptTopic: 'Common foods, drinks, and snacks',
    color: 'bg-red-100 hover:bg-red-200 border-red-400 text-red-800',
    icon: 'utensils'
  },
  {
    id: 'body-parts',
    name: 'Body Parts',
    description: 'Hand, Head, Leg',
    promptTopic: 'Human body parts',
    color: 'bg-rose-100 hover:bg-rose-200 border-rose-400 text-rose-800',
    icon: 'person'
  },
  {
    id: 'clothing',
    name: 'Clothing',
    description: 'Shirt, Hat, Shoes',
    promptTopic: 'Clothing and accessories',
    color: 'bg-cyan-100 hover:bg-cyan-200 border-cyan-400 text-cyan-800',
    icon: 'shirt'
  },
  {
    id: 'family',
    name: 'Family',
    description: 'Mom, Dad, Sister',
    promptTopic: 'Family members and people',
    color: 'bg-violet-100 hover:bg-violet-200 border-violet-400 text-violet-800',
    icon: 'users'
  },
  {
    id: 'school',
    name: 'School',
    description: 'Book, Desk, Pen',
    promptTopic: 'Classroom items and school vocabulary',
    color: 'bg-yellow-100 hover:bg-yellow-200 border-yellow-400 text-yellow-800',
    icon: 'graduation-cap'
  },
  {
    id: 'weather',
    name: 'Weather',
    description: 'Sun, Rain, Snow',
    promptTopic: 'Weather and nature terms',
    color: 'bg-sky-100 hover:bg-sky-200 border-sky-400 text-sky-800',
    icon: 'sun'
  },
  {
    id: 'transport',
    name: 'Transport',
    description: 'Car, Bus, Train',
    promptTopic: 'Vehicles and transportation',
    color: 'bg-slate-100 hover:bg-slate-200 border-slate-400 text-slate-800',
    icon: 'car'
  },
  {
    id: 'actions',
    name: 'Action Verbs',
    description: 'Run, Jump, Sleep',
    promptTopic: 'Common action verbs for kids',
    color: 'bg-fuchsia-100 hover:bg-fuchsia-200 border-fuchsia-400 text-fuchsia-800',
    icon: 'activity'
  },
  {
    id: 'feelings',
    name: 'Feelings',
    description: 'Happy, Sad, Mad',
    promptTopic: 'Emotions and feelings',
    color: 'bg-indigo-100 hover:bg-indigo-200 border-indigo-400 text-indigo-800',
    icon: 'smile-circle'
  },
  {
    id: 'numbers',
    name: 'Numbers',
    description: 'One, Two, Ten',
    promptTopic: 'Numbers (spelling one to twenty)',
    color: 'bg-teal-100 hover:bg-teal-200 border-teal-400 text-teal-800',
    icon: 'hash'
  },
  {
    id: 'days',
    name: 'Days',
    description: 'Monday, Friday',
    promptTopic: 'The 7 days of the week',
    color: 'bg-sky-100 hover:bg-sky-200 border-sky-400 text-sky-800',
    icon: 'calendar'
  },
  {
    id: 'months',
    name: 'Months',
    description: 'June, July',
    promptTopic: 'The 12 months of the year',
    color: 'bg-emerald-100 hover:bg-emerald-200 border-emerald-400 text-emerald-800',
    icon: 'calendar-days'
  },
  {
    id: 'colors-shapes',
    name: 'Colors & Shapes',
    description: 'Red, Circle',
    promptTopic: 'Basic colors and geometric shapes',
    color: 'bg-purple-100 hover:bg-purple-200 border-purple-400 text-purple-800',
    icon: 'palette'
  },
];

const MenuScreen: React.FC<MenuScreenProps> = ({ onSelectRule, onCustomWords, questionCount, setQuestionCount }) => {
  const [customText, setCustomText] = useState('');

  const handleCustomSubmit = () => {
    const words = customText.split(/[\n,]+/).map(w => w.trim()).filter(w => w.length > 0);
    if (words.length > 0) {
      onCustomWords(words);
    }
  };

  const renderRuleCard = (rule: PhonicsRule) => (
    <button
      key={rule.id}
      onClick={() => onSelectRule(rule)}
      className={`
        relative p-4 rounded-2xl border-b-4 border-r-4 transition-all active:scale-95 active:border-b-0 active:border-r-0 active:mt-1 active:ml-1
        flex flex-col items-center justify-center gap-2 h-40 shadow-sm
        ${rule.color}
      `}
    >
      <div className="bg-white/50 p-2 rounded-full">
         {rule.icon === 'star' && <Star className="w-6 h-6" />}
         {rule.icon === 'sparkles' && <Sparkles className="w-6 h-6" />}
         {rule.icon === 'zap' && <Zap className="w-6 h-6" />}
         {rule.icon === 'layers' && <Layers className="w-6 h-6" />}
         {rule.icon === 'heart' && <Heart className="w-6 h-6" />}
         {rule.icon === 'calendar' && <Calendar className="w-6 h-6" />}
         {rule.icon === 'calendar-days' && <CalendarDays className="w-6 h-6" />}
         {rule.icon === 'palette' && <Palette className="w-6 h-6" />}
         {rule.icon === 'cat' && <Cat className="w-6 h-6" />}
         {rule.icon === 'carrot' && <Carrot className="w-6 h-6" />}
         {rule.icon === 'person' && <PersonStanding className="w-6 h-6" />}
         {rule.icon === 'hash' && <Hash className="w-6 h-6" />}
         {rule.icon === 'utensils' && <Utensils className="w-6 h-6" />}
         {rule.icon === 'shirt' && <Shirt className="w-6 h-6" />}
         {rule.icon === 'users' && <Users className="w-6 h-6" />}
         {rule.icon === 'graduation-cap' && <GraduationCap className="w-6 h-6" />}
         {rule.icon === 'sun' && <Sun className="w-6 h-6" />}
         {rule.icon === 'car' && <Car className="w-6 h-6" />}
         {rule.icon === 'activity' && <Activity className="w-6 h-6" />}
         {rule.icon === 'smile-circle' && <Smile className="w-6 h-6" />}
      </div>
      <span className="text-lg font-bold leading-tight">{rule.name}</span>
      <span className="text-xs opacity-80">{rule.description}</span>
    </button>
  );

  return (
    <div className="flex flex-col items-center min-h-screen p-6 max-w-5xl mx-auto w-full">
      <div className="text-center mb-6 animate-pop">
        <h1 className="text-4xl md:text-5xl font-bold text-indigo-600 mb-2 tracking-tight">
          Phonics Adventure
        </h1>
        <p className="text-xl text-gray-500 font-medium">Listen & Learn!</p>
      </div>

      {/* Settings Bar */}
      <div className="w-full bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-gray-600 font-bold flex items-center gap-2">
           <PenTool size={18} />
           <span>Words per Test:</span>
        </div>
        <div className="flex bg-gray-100 rounded-lg p-1">
          {[5, 10, 15].map(count => (
            <button
              key={count}
              onClick={() => setQuestionCount(count)}
              className={`px-4 py-2 rounded-md font-bold text-sm transition-all ${
                questionCount === count 
                ? 'bg-white text-indigo-600 shadow-sm' 
                : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {count}
            </button>
          ))}
        </div>
      </div>

      {/* Phonics Section */}
      <div className="w-full mb-8">
        <div className="flex items-center gap-2 mb-4 px-2">
          <BookOpen className="text-indigo-500 w-6 h-6" />
          <h2 className="text-xl font-bold text-gray-700">Phonics & Patterns</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full">
          {PHONICS_RULES.map(renderRuleCard)}
        </div>
      </div>

      {/* Vocabulary Section */}
      <div className="w-full mb-8">
        <div className="flex items-center gap-2 mb-4 px-2">
          <Smile className="text-pink-500 w-6 h-6" />
          <h2 className="text-xl font-bold text-gray-700">Vocabulary & Topics</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full">
          {VOCAB_RULES.map(renderRuleCard)}
        </div>
      </div>

      {/* Custom Input Section */}
      <div className="w-full bg-indigo-50 rounded-3xl p-6 border-2 border-dashed border-indigo-200">
        <div className="flex items-center gap-2 text-indigo-800 font-bold mb-3">
          <PenTool size={20} />
          <span>Enter Your Own Words</span>
        </div>
        <textarea 
          className="w-full p-4 rounded-xl border border-indigo-100 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-300 outline-none text-gray-700 placeholder-gray-400 mb-4 h-24 resize-none"
          placeholder="e.g. cat, bat, hat, rain, train"
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
        />
        <button 
          onClick={handleCustomSubmit}
          disabled={!customText.trim()}
          className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md transition-all"
        >
          <PlayCircle size={20} />
          Group & Play Custom Words
        </button>
      </div>
      
      <div className="mt-12 text-gray-400 text-sm flex items-center gap-2 justify-center">
        <Music size={16} />
        <span>Powered by Gemini 2.5 Flash TTS</span>
      </div>
    </div>
  );
};

export default MenuScreen;