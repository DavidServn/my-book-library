import { useState } from 'react';
import { useLibrary } from '../hooks/useLibrary';
import { Sparkles, Copy, Check } from 'lucide-react';

export const Prompt = () => {
  const { generatePrompt } = useLibrary();
  const [mode, setMode] = useState<'similar' | 'explore'>('similar');
  const [genre, setGenre] = useState<string | undefined>(undefined);
  const [prompt, setPrompt] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    const text = await generatePrompt(mode, genre);
    setPrompt(text);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold">AI Recommendation Prompt</h2>
      
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Goal</label>
          <div className="flex space-x-4">
            <button
              onClick={() => setMode('similar')}
              className={`px-4 py-2 rounded-lg border transition-colors ${mode === 'similar' ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
            >
              Similar to my taste
            </button>
            <button
              onClick={() => setMode('explore')}
              className={`px-4 py-2 rounded-lg border transition-colors ${mode === 'explore' ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
            >
              Explore new genre
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Restrict by Type (Optional)</label>
          <select
            value={genre || ''}
            onChange={(e) => setGenre(e.target.value || undefined)}
            className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Genres</option>
            <option value="Fiction">Fiction</option>
            <option value="Non-Fiction">Non-Fiction</option>
            <option value="Educational">Educational / Textbooks</option>
            <option value="Graphic Novels">Graphic Novels & Comics</option>
            <option value="Poetry">Poetry</option>
          </select>
        </div>

        <button 
          onClick={handleGenerate}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
        >
          <Sparkles size={20} />
          <span>Generate Prompt</span>
        </button>
      </div>

      {prompt && (
        <div className="bg-gray-100 dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 relative">
          <button 
            onClick={handleCopy}
            className="absolute top-4 right-4 p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
          </button>
          <pre className="whitespace-pre-wrap font-mono text-sm text-gray-800 dark:text-gray-200">
            {prompt}
          </pre>
        </div>
      )}
    </div>
  );
};
