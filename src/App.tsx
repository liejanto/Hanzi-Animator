import { useState, useEffect } from 'react';
import { StrokeAnimation } from './components/StrokeAnimation';
import { fetchStrokeData, isValidHanzi, type CharacterStrokeData } from './services/strokeApi';
import './App.css';

// Common characters for quick selection
const commonCharacters = ['我', '中', '文', '字', '你', '好', '是', '不', '吃', '学'];

function App() {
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
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2 chinese-text">Stroke Order</h1>
          <p className="text-gray-600">Learn Chinese character stroke order</p>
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
              className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-2xl"
              maxLength={1}
            />
            <button
              type="submit"
              className="px-6 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Show'}
            </button>
          </div>

          {/* Quick Selection Buttons */}
          <div className="mt-4 flex flex-wrap gap-2 justify-center">
            {commonCharacters.map((char) => (
              <button
                key={char}
                onClick={() => setCurrentCharacter(char)}
                className="w-10 h-10 text-2xl font-bold bg-white border border-gray-300 rounded-full hover:bg-blue-50 hover:border-blue-300 transition-colors"
                disabled={loading}
              >
                {char}
              </button>
            ))}
          </div>
        </form>

        {/* Loading/Error States */}
        {loading && (
          <div className="text-center p-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading stroke data...</p>
          </div>
        )}

        {error && (
          <div className="text-center p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600">{error}</p>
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