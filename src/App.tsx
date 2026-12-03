import { useState } from 'react';
import { StrokeAnimation } from './components/StrokeAnimation';
import { strokeData } from './data/strokeData';
import './App.css';

function App() {
  const [inputValue, setInputValue] = useState('我');
  const [currentCharacter, setCurrentCharacter] = useState('我');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (trimmed.length === 1 && strokeData[trimmed]) {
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
            >
              Show
            </button>
          </div>
          
          {/* Quick Selection Buttons */}
          <div className="mt-4 flex flex-wrap gap-2 justify-center">
            {Object.keys(strokeData).map((char) => (
              <button
                key={char}
                onClick={() => setCurrentCharacter(char)}
                className="w-10 h-10 text-2xl font-bold bg-white border border-gray-300 rounded-full hover:bg-blue-50 hover:border-blue-300 transition-colors"
                title={`${char}: ${strokeData[char].pinyin} - ${strokeData[char].meaning}`}
              >
                {char}
              </button>
            ))}
          </div>
        </form>

        {/* Animation Display */}
        {strokeData[currentCharacter] && (
          <StrokeAnimation 
            character={currentCharacter} 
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