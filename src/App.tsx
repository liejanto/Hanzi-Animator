import { useState, useEffect } from 'react';
import { StrokeAnimation } from './components/StrokeAnimation';
import { fetchStrokeData, isValidHanzi, type CharacterStrokeData } from './services/strokeApi';

// Characters with bilingual labels
const PRESET_CHARACTERS = [
  { char: '永', pinyin: 'yǒng', meaning: 'Abadi' },
  { char: '學', pinyin: 'xué', meaning: 'Belajar' },
  { char: '愛', pinyin: 'ài', meaning: 'Cinta' },
  { char: '漢', pinyin: 'hàn', meaning: 'Mandarin' },
  { char: '你', pinyin: 'nǐ', meaning: 'Kamu' },
  { char: '好', pinyin: 'hǎo', meaning: 'Baik' },
  { char: '水', pinyin: 'shuǐ', meaning: 'Air' },
  { char: '火', pinyin: 'huǒ', meaning: 'Api' },
  { char: '山', pinyin: 'shān', meaning: 'Gunung' },
  { char: '心', pinyin: 'xīn', meaning: 'Hati' },
];

export function App() {
  const [inputValue, setInputValue] = useState('永');
  const [characters, setCharacters] = useState<string[]>(['永', '愛', '學', '漢', '你', '好']);
  const [currentCharacter, setCurrentCharacter] = useState('永');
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
      if (!characters.includes(trimmed)) {
        setCharacters([trimmed, ...characters.slice(0, 7)]);
      }
      setCurrentCharacter(trimmed);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit(e as any);
    }
  };

  const selectPreset = (char: string) => {
    if (!characters.includes(char)) {
      setCharacters([char, ...characters.slice(0, 7)]);
    }
    setCurrentCharacter(char);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 py-12 px-4 text-white">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <header className="text-center mb-10">
          <h1 className="text-4xl font-bold mb-3 chinese-text">
            Stroke Order
          </h1>
          <p className="text-slate-400">Hanzi character stroke animation</p>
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

          {/* Preset Grid */}
          <div id="presetGrid" className="mt-5 grid grid-cols-4 gap-2">
            {PRESET_CHARACTERS.map((item) => (
              <button
                key={item.char}
                type="button"
                onClick={() => selectPreset(item.char)}
                className="group flex flex-col items-center p-2 rounded-xl bg-white hover:bg-indigo-500 border border-slate-700 hover:border-indigo-500 transition-all shadow-md"
              >
                <span className="font-hanzi text-2xl font-bold text-ink-800 group-hover:text-white leading-tight">
                  {item.char}
                </span>
                <span className="text-[10px] font-medium text-stone-500 group-hover:text-white/90 mt-0.5">
                  {item.pinyin}
                </span>
                <span className="text-[9px] text-stone-400 group-hover:text-white/90 truncate max-w-full">
                  {item.meaning}
                </span>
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
          />
        )}
      </div>
    </div>
  );
}

export default App;