import { useState, useEffect } from 'react';
import { StrokeAnimation } from './components/StrokeAnimation';
import { fetchStrokeData, isValidHanzi, type CharacterStrokeData } from './services/strokeApi';
import './App.css';

// Common characters for quick selection
const commonCharacters = ['我', '中', '文', '字', '你', '好', '是', '不', '吃', '学'];

export function App() {
  const [inputValue, setInputValue] = useState('我');
  const [currentCharacter, setCurrentCharacter] = useState('我');
  const [characterData, setCharacterData] = useState<CharacterStrokeData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch data when character changes
  useEffect(() => {
    const loadData = async () => {
      if (!isValidHanzi(currentCharacter)) {
        setError('Please enter a valid Hanzi character (Chinese character)');
        setCharacterData(null);
        return;
      }
      
      setLoading(true);
      setError(null);
      
      try {
        const data = await fetchStrokeData(currentCharacter);
        setCharacterData(data);
      } catch {
        setError('Failed to load character data');
        setCharacterData(null);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [currentCharacter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (isValidHanzi(trimmed)) {
      setCurrentCharacter(trimmed);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit(e as any);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 py-12 px-4 text-white">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <header className="text-center mb-10">
          <h1 className="text-4xl font-bold mb-3 chinese-text">
            Stroke Order
          </h1>
          <p className="text-slate-400">Learn Chinese character stroke order</p>
        </header>

        {/* Search Form */}
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter a Hanzi character..."
              className="flex-1 px-4 py-3 border-2 border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-800 text-center text-3xl chinese-text"
              maxLength={1}
              autoFocus
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {loading ? 'Loading...' : 'Show'}
            </button>
          </div>

          {/* Quick Selection Buttons */}
          <div className="mt-5 flex flex-wrap gap-2 justify-center">
            {commonCharacters.map((char) => (
              <button
                key={char}
                onClick={() => setCurrentCharacter(char)}
                disabled={loading}
                className="w-12 h-12 text-2xl font-bold bg-slate-800 border-2 border-slate-600 rounded-full hover:bg-indigo-500 hover:border-indigo-400 transition-all duration-200 disabled:opacity-50"
                title={char}
              >
                {char}
              </button>
            ))}
          </div>
        </form>

        {/* Loading/Error States */}
        {loading && (
          <div className="text-center p-6 bg-slate-800/50 rounded-2xl border border-slate-700">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-3 text-slate-300">Loading stroke data...</p>
          </div>
        )}

        {error && (
          <div className="text-center p-6 bg-red-900/30 border border-red-500/50 rounded-2xl">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* Animation Display */}
        {!loading && !error && characterData && (
          <StrokeAnimation
            character={currentCharacter}
            data={characterData}
            onComplete={() => {
              // Animation completed
            }}
          />
        )}
      </div>
    </div>
  );
}

export default App;